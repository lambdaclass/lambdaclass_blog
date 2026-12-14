+++
title = "Hunting a 6.84 GiB Bug in Lean 4 (and Profiling All 8,624 Modules of Mathlib)"
date = 2026-12-13
path = "leanprof-profiling-lean-4-programs-and-proofs"
slug = "leanprof-profiling-lean-4-programs-and-proofs"
description = "Rewriting a Lean 4 tokenizer made it 30x slower because one stray reference silently copied 6.84 GiB. We built leanprof to catch silent copies, allocations, build memory, and compile-time heartbeats across all 8,624 modules of Mathlib."

[taxonomies]
tag = ["Programming Languages", "Performance"]

[extra]
authors = ["LambdaClass"]
feature_image = "/images/2026/leanprof-profiling-lean-4-programs-and-proofs/mathlib-explorer.png"
math = false
+++

A few months ago we tried to speed up the tokenizer in [lean-compiler-backend](https://github.com/unbalancedparentheses/lean-compiler-backend), a QBE-compatible compiler backend written in Lean 4. The original version used a `for c in source` loop with seven `let mut` variables. Lean compiled that into a `WellFounded.opaqueFix₃` loop that allocated seven constructor cells per byte: **4.07 million allocations** just to tokenize 562 KB of zlib input.

We rewrote it to carry loop state in function arguments and read bytes in place with `getUTF8Byte`. The new version was **30 times slower**.

Nothing in the Lean code looked suspicious. The loop was linear, it did less work than before, and its output matched byte for byte. The entire slowdown came from one binding written above a chain of branches:

```lean
let flush := ... tokens.push ...
```

Because `tokens` was still reachable in the other branches, its reference count was 2 when `push` ran. Lean's runtime checks whether an array has a single owner before mutating it in place. When it does not, `lean_array_push` allocates a new buffer and copies every element first. On zlib's `crc32` alone, that single binding copied the token array **91,020 times**, moving **6.84 GiB** of memory. Moving the push inside the branches that actually flushed dropped copies to zero and cut whole-program allocations by **28%** (11.9M down to 8.6M).

A standard sampling profiler (`perf`, `samply`, Instruments) shows you CPU time inside `lean_copy_expand_array`. If you demangle Lean's C symbols, you can see which function called it. It cannot tell you how many times it copied, how many bytes it moved, whether the array was shared vs. multi-threaded vs. a compile-time constant, or which `lean_inc` in the generated C stole exclusivity.

We built [leanprof](https://github.com/lambdaclass/leanprof) (`v0.2.1`) to answer those questions directly across runtime code, tactic proofs, and parallel Lake builds.

## How Perceus silently turns linear loops quadratic

Lean values are immutable in the surface language, and Perceus reference counting makes `Array.push`, `String.push`, and `ByteArray.push` amortized O(1) as long as the object is *exclusive* (reference count 1, never shared across threads). Break that invariant by accident and an O(n) loop becomes O(n²) with no compiler warning and no visible clue in the source.

Take a minimal version (`Examples/CopyBug.lean`):

```lean
def buildWithHistory (n : Nat) : Array Nat × Array (Array Nat) := profile! "buildWithHistory" Id.run do
  let mut acc : Array Nat := Array.mkEmpty 0
  let mut history : Array (Array Nat) := #[]
  for i in [0:n] do
    history := history.push acc
    acc := acc.push i
  return (acc, history)
```

In the C that Lake writes to `.lake/build/ir/`, the loop body compiles to:

```c
lean_inc(v_fst_30_);
v___x_35_ = lean_array_push(v_snd_31_, v_fst_30_);
lean_inc(v_i_26_);
v___x_36_ = lean_array_push(v_fst_30_, v_i_26_);
```

`v_fst_30_` is `acc`. The `lean_inc` hands a second reference to `history` right before `acc.push i`, so iteration `i` copies `i` elements.

When you run `leanprof run` on any Lake executable, it recompiles the project's C with macro shims (`-Dlean_array_push=leanprof_array_push` and friends) and links a small C runtime. We learned the hard way not to do this in place. An earlier version swapped instrumented `.o` files inside `.lake/build` and restored the originals afterwards; four rounds of review each found another edge case (interrupted runs, `--no-deps`, Lake's artifact cache, cross-device renames) that left projects failing to link with `undefined symbol: leanprof_dec_ref_cold`. We threw the swap code away. Instrumented builds now live entirely inside `.lake/leanprof/build` and never touch a project's normal build directories.

For `copybug -- 2000`, `leanprof run` prints:

```
     calls      total       self  %wall       mean        p50        p99  scope  (where)
         1     3.1 ms     3.1 ms  11.8%     3.1 ms     3.0 ms     3.0 ms  buildWithHistory  (Examples/CopyBug.lean:17)
         1   108.6 µs*   67.4 µs   0.4%   108.6 µs    98.3 µs    98.3 µs  report  (Examples/CopyBug.lean:35)
     10945    41.1 µs*   41.1 µs   0.2%      44 ns       0 ns     304 ns  fib  (Examples/CopyBug.lean:15)
         1    10.9 µs    10.9 µs   0.0%    10.9 µs    10.8 µs    10.8 µs  build  (Examples/CopyBug.lean:25)

copies of non-exclusive values (each one copied the whole value)
  copies       bytes       time  %scope  kind   why     in scope          function  (where)
    2001    15.3 MiB     3.1 ms   98.8%  Array  shared  buildWithHistory  buildWithHistory (in Std.Legacy.Range.forIn'.loop)  (Examples/CopyBug.lean:17)
```

Running `leanprof explain` then inspects the C in `.lake/build/ir/`, traces backwards from the copying `lean_array_push` to the `lean_inc` that bumped the refcount, and reports the matching Lean lines along with the exact C lines as evidence:

```
$ leanprof explain
buildWithHistory (in Std.Legacy.Range.forIn'.loop)  Examples/CopyBug.lean:17
  Array copies: 1999 shared, 2 of a constant; 15.3 MiB, 3.10 ms copying
  why: `acc` is stored in `history` at line 21 (`history := history.push acc`) and is updated
       afterwards at line 22 (`acc := acc.push i`): both refer to the same Array, so the Array.push
       copies it.
  where: Examples/CopyBug.lean lines 21, 22
  evidence: .lake/build/ir/Examples/CopyBug.c:186 `v___x_36_ = lean_array_push(v_fst_30_, v_i_26_);`, second reference at .lake/build/ir/Examples/CopyBug.c:183
```

Static IR analysis only works inside one function. When the extra reference came from a caller, `leanprof explain --why EXE` wraps `lean_inc` at runtime to catch where copied objects picked up their second owner.

## Seven catches from pointing leanprof at real Lean projects

Once the shims worked, we pointed `leanprof` at real Lean 4 codebases without editing a line of their source: our own compilers (`lean-compiler-backend` and `concrete`), `doc-gen4`, `verso`, `lean-regex`, `LeanProfiler`, and `Lake` itself. Nearly every one turned up something none of us would have guessed from reading the code.

### A profiler that copied its own event log on every span

While benchmarking `leanprof` against [LeanProfiler](https://github.com/lean-dojo/LeanProfiler), we noticed LeanProfiler's per-span overhead started at 4.6 µs and grew to **88.5 µs** as runs got longer. Pointing `leanprof run` at LeanProfiler itself explained why immediately: at 4,000 spans, `completeSpan` made **8,002 array copies (61.1 MiB)**.

LeanProfiler keeps its recorded events in an array inside a global `Std.Mutex`. In Lean's runtime, any object reachable from more than one thread is marked multi-threaded (`m_rc == 0`) and is never mutated in place again, even when only one pointer to it exists. Every span recorded copied every span recorded before it.

### A copy fix that accidentally added 59,514 allocations

In `lean-compiler-backend`'s `CFG.build`, `leanprof explain` flagged `successors.set! i (successors[i]!.push target)` copying inner arrays 121,054 times because `successors` still held element `i` during `push`. Switching to `Array.modify` takes the element out first.

Our first patch updated `successors` and `predecessors` inside the same loop. Checking it with `leanprof run --allocs` showed that copies dropped while total allocations *went up* by **59,514**, because the pair carrying both arrays through the loop stopped hitting Lean's constructor reuse pass. Filling `predecessors` in a second pass eliminated both. In the same codebase, `Parser.peek` returned `Option String` through `StateT` over `Except` (three heap allocations per call, **910,550** total); marking it `@[inline]` and adding `peekIs` dropped all 910k allocations to zero.

### `doc-gen4`: one quadratic SQL join and SQLite's hidden memory mutex

Running `leanprof sample` and `leanprof run` on [doc-gen4](https://github.com/leanprover/doc-gen4) (generating API docs for Lean's `Std`: 50,979 constants, 494 modules) surfaced three distinct bottlenecks in one afternoon.

In Pass 1 (`genCore`, 68 s), **59%** of the run went to `computeEquations?` realizing equation lemmas that the HTML renderer later discards when they are too large, and `DocGen4.Process.process` copied module member arrays **29,026 times (69.9 MiB)** by reading `res[moduleName]!` before pushing.

In Pass 2 (`fromDb`), **66% of CPU time** was a single SQL query (`getContainedNames`) doing a quadratic range self-join per module instead of sorting ranges once in Lean. Another **12.7% of total CPU time** was 20 parallel rendering tasks stalling inside `sqlite3_mutex_enter` from `sqlite3Malloc` and `sqlite3_free`. Each task had its own database connection, so the lock contention made no sense until we checked the C build flags: SQLite maintains global memory statistics behind a mutex unless compiled with `-DSQLITE_DEFAULT_MEMSTATUS=0`, and `leansqlite` did not pass that flag.

### `verso`: pretty-printing JSON inside a binary-search comparator

[Verso](https://github.com/leanprover/verso) builds Lean's official manuals. Profiling its user guide turned up **23% of total CPU time** in `Index.addEntry.cmpEntry`, 90% of that inside `Std.Format.pretty`. `Array.binInsert` was comparing index entries with the same id via `toString e1 < toString e2`, rendering both JSON values to formatted strings on every step of a binary search.

At compile time, a three-line function (`renderTaggedInMeta`) cost **125.0 M heartbeats** (15% of four modules, all in codegen) because calling SubVerso's monad-polymorphic `renderTagged` with eight instance arguments forced the compiler to re-specialize and recompile the whole function for `ReaderT Context MetaM`. Static asset decoding (`Z85.decodeChunk`) also allocated **1.23 million times** for 1.2 MB of embedded data by returning four bytes as a nested tuple and building a `Substring` per 5-byte chunk.

### `lean-regex`: 15 allocations per character and 13.7M indirect closure calls

Profiling [lean-regex](https://github.com/pandaman64/lean-regex) (a verified NFA / Pike VM regex engine) on 4.58 MB of Lean source turned up **204.9 million allocations (4.58 GiB)** across 13.7M input characters, **15 allocations per character**, with a third of total CPU in malloc and free. The ε-closure work stack was a `List` instead of a reusable `Array` kept in the search state. `leanprof run --counters` also caught **13,702,767 indirect closure applications** (`lean_apply_3`), 100% of them from one unspecialized `Strategy` parameter on `Regex.VM.εClosure`.

### `concrete`: 979k string copies and 2.93M failed reuse checks

On [Concrete](https://github.com/lambdaclass/concrete), our systems language whose compiler is written in Lean 4, compiling a Lox interpreter plus its standard library triggered **979,199 string copies** and **2,933,669 failed constructor reuse checks** inside a single `filterMap` in `elabModule` that scanned every method signature of an imported module for every imported symbol. Another **9.2% of self CPU** went to `List.reverseAux` from `xs := xs ++ [x]` inside elaborator loops, alongside per-character `Option Char` heap allocations in `LexerState.advance`.

### `Lake` itself: 19% faster no-op builds on Mathlib projects

Using `leanprof run --core --allocs` (which rewrites symbol references in copies of Lean's precompiled `Init`, `Std`, and `Lean` archives with `objcopy`), we profiled a no-op `lake build` on a 3,709-module Mathlib project. Lake's build job queue did **3,700 array copies (5.4 MiB)** between monitor drains. `Lake.Package.findModule?` made **758,544 allocations** (22% of all Lake allocations) because `self.leanLibs` allocated a fresh array of `ConfigTarget`s on every import lookup. Up-to-date modules were `stat`ed 35 times each (131,215 `stat` calls in total).

Four small patches (caching the first existence check, scanning `targetDecls` directly, switching the job queue to a list, and using `posix_spawnp`) cut the no-op build by **19%** (median 1.583 s down to 1.285 s across 20 interleaved runs). All seven candidate patches are in [docs/upstream/lean4](https://github.com/lambdaclass/leanprof/tree/main/docs/upstream/lean4) and tracked upstream in [leanprover/lean4#17179](https://github.com/leanprover/lean4/issues/17179).

## Compile time: Batteries and all 8,624 modules of Mathlib

Slow Lean compilation is a separate world. `set_option trace.profiler true` prints wall-clock times for one file at a time, and wall clock swings by 15–50% whenever other cores are busy.

Lean also counts **heartbeats**, an internal deterministic measure of elaboration work. Across two runs of all 195 modules of Batteries (~1.5 billion heartbeats), `leanprof elab --project --heartbeats` differed by 3,394 heartbeats total, about **2 parts in a million**. That is reproducible enough to diff on every pull request.

`leanprof elab` drives modules in parallel through an in-process driver, recording per-declaration phase splits (elaboration, kernel, compiler, linters), exact `line:col` spans for individual terms and tactics, repeated work across files, and a table attributing `isDefEq` unfolds, `whnf`, `simp`, and `Meta.synthInstance` back to the definition that caused the work.

Profiling all 195 modules of Batteries `v4.35.0` took 17 seconds on 18 cores (against 13.3 s for a clean `lake build`). `decreasing_tactic` (14.4%) and `get_elem_tactic` (9.7%) took nearly a quarter of the entire library's heartbeats. More surprisingly, `Std.Iterator.IsPlausibleStep` (`Init/Data/Iterators/Basic.lean:375`) was unfolded **24,369 times** across 69 declarations (2.3 s of `isDefEq` work), mostly inside `RBTree` proofs that never mention iterators: termination proofs were unifying through the iterator library's step relation. That only shows up when unfolds are summed per definition across the whole package.

Next, we ran `leanprof elab --heartbeats` across all **8,624 modules** of Mathlib `v4.35.0` (commit `56a005855e`): **261.55 G heartbeats** (82.5% elaboration, 11.4% linters, 4.18% kernel, 1.93% compiler), **532,932 declarations** with cost, and **2,262,367 exact term and tactic ranges**.

To make that browsable without shipping a 200 MB HTML file, `leanprof html --site` emits a slim index plus one `.json.gz` chunk per module, decompressed on demand in the browser via `DecompressionStream`. It is live at the [Mathlib v4.35.0 Explorer](https://lambdaclass.github.io/leanprof/docs/profiles/mathlib-v4.35.0-all/index.html) (press `/` to jump straight to any module).

![Mathlib v4.35.0 Explorer showing 262 GHB across 8,624 modules](/images/2026/leanprof-profiling-lean-4-programs-and-proofs/mathlib-explorer.png)

Inspecting the 20 slowest files turned up two concrete patches, and submitting both upstream produced an instructive contrast:

**1. `Lp` binders and deferred `volume_tac` ([Mathlib PR #47317](https://github.com/leanprover-community/mathlib4/pull/47317)).** In `Analysis/Fourier/FourierTransform.lean`, eight one-line `rfl` lemmas were burning 37–63 M heartbeats each. The definitions table pointed straight at `MeasureTheory.AEEqFun` (360 M across those 8 lemmas), and repeated work showed `↥(Lp E 1 ?m) =?= ↥(Lp E 1 volume)` running 68 times (131 M).

In `(f : Lp (α := V) E 1)`, the measure is an `autoParam` (`by volume_tac`). In Lean's `src/Lean/Elab/App.lean`, `optParam` substitutes its default immediately, whereas `autoParam` creates a synthetic tactic metavariable that stays unassigned and non-assignable until the end of the declaration signature. Every coercion along the way tries to unify `?m` with `volume` and unfolds the `Lp` quotient before failing with `stuckMVar`. Passing `(volume : Measure V)` explicitly cut `FourierTransform.lean` from 526.4 M to 164.3 M heartbeats (**−68.8%**) and `LpSpace.lean` from 107.8 M to 57.9 M (**−46.3%**). On Mathlib's own Radar benchmark bot (Lean `v4.37.0-rc2`), the PR dropped module instructions by **−49.82% (−34.4G)** on `FourierTransform.lean` and **−42.52% (−9.0G)** on `LpSpace.lean`.

**2. Bare numeral exponents in `Formula.lean`.** On `v4.35.0`, two plain polynomial definitions (`negDblY` and `dblX`) in `AlgebraicGeometry/EllipticCurve/Projective/Formula.lean` cost ~150 M heartbeats each because bare `^ 2` and `^ 3` triggered 11,309 `instHPow` retries. Typing them as `^ (2 : ℕ)` cut the file by **−55.3%** (441 M to 197 M, 8.2 s to 2.6 s). When we opened that patch against current Mathlib `master` (`v4.37.0-rc2`), Radar showed only **−2.58%**. Checking the Lean 4 history explained why: [leanprover/lean4#15863](https://github.com/leanprover/lean4/pull/15863) had already landed in Lean core to skip retrying stuck type-class goals whose metavariables had not changed, fixing the quadratic blowup at the source. We closed the PR — fixing the elaborator beats cluttering polynomials with `: ℕ`.

Across those same 20 slowest Mathlib files on `v4.35.0`, 252 declarations wrapped in `set_option backward.isDefEq.respectTransparency false in` accounted for **25.6%** of total heartbeats (2.34 G out of 9.15 G), including 560 M of `Modules/Tilde.lean`'s 879 M.

## Exact CI checks and refusing fake proof speedups

Wall-time benchmarks on shared CI runners produce mostly noise. Shared copies, allocation counts, call counts, and heartbeats do not move because of noisy neighbors.

In unit tests, `expectNoCopies` fails the test if a shared copy happens:

```lean
let r ← (expectNoCopies (pure (linear 100)) |>.toBaseIO)
```

In CI, `leanprof compare base.json new.json` exits non-zero if shared copies grow at any site, total allocations increase, a scope's call count changes, or a declaration's heartbeats rise by more than 1% and 1,000. Our GitHub Action (`lambdaclass/leanprof@main`) profiles base and head on the same runner and posts the diff on the pull request.

For automated optimization loops (`leanprof experiment` and agents calling `leanprof mcp`), we added a Lean-specific guard. In Lean, the easiest fake "speedup" is dropping a proof obligation, introducing a `sorry`, or adding an axiom. Before `leanprof experiment` even runs a timing comparison, it runs a **proof-preservation audit** that rejects any candidate change that alters theorem statements, adds axioms, or drops tests.

For multi-core builds that OOM in CI, `leanprof build-memory` measures real peak RSS per `lean` process, build critical path, slack, and DAG-aware safe `-j` limits for a RAM budget. Any JSON report can be viewed with `leanprof html`, in VS Code, or by dropping it into the 100% client-side [Report Viewer](https://lambdaclass.github.io/leanprof/viewer/).

## How leanprof compares to other Lean 4 tools

Most Lean 4 performance tools cover one slice of the problem. We benchmarked `leanprof` head-to-head against them ([full results](https://github.com/lambdaclass/leanprof/blob/main/bench/RESULTS.md), [compile-time comparison](https://github.com/lambdaclass/leanprof/blob/main/docs/case-studies/compile-time-vs-lean-source-profiler.md)):

| Tool | Focus | Measured difference with `leanprof` |
|---|---|---|
| **[LeanProfiler](https://github.com/lean-dojo/LeanProfiler)** | Manual runtime spans + Perfetto traces | Requires source edits and costs 4.6 µs per span at first, rising to 88.5 µs as its `Std.Mutex` event array copies. `leanprof` probes cost 5–8 ns on Apple Silicon (23 ns on Linux), need no source edits (`--auto`), and report shared copies, allocations, and IR causes. |
| **[lean-source-profiler](https://github.com/Vilin97/lean-source-profiler)** | Exact source-range compile profiling | Sequential whole-project runs took 103–152 s on Batteries vs. 17 s in parallel with `leanprof elab --project`; detailed mode is 1.3–1.9× slower per file and records wall time only (no deterministic `--heartbeats`, cross-file repeated work, or CI diffing). Its compact mode is slightly lighter on files with many tiny `match` expressions (`RBTree/WF.lean`), where `leanprof` keeps `trace.profiler` on to separate kernel, compiler, and linter cost. |
| **[LeanBench](https://github.com/alok/LeanBench)** | In-Lean benchmark suites | Requires benchmark code inside the project. On paired regression tests, `leanprof measure-pair` caught 2% slowdowns 5/5 times with 0/120 false positives, vs. 0/5 and 21/120 false positives for LeanBench at a 5% threshold. `leanprof` also imports and exports LeanBench JSON. |
| **[lakeprof](https://github.com/Kha/lakeprof)** | Lake build critical paths | `leanprof build-memory` covers critical paths, per-module slack, rebuild impact, `-j` scaling, and Perfetto/DOT exports, and adds per-module peak RSS, DAG-aware safe `-j` limits for a RAM cap, and a Gantt timeline. |
| **[FlameTC](https://github.com/hargoniX/Flame) & [rust-leanwake](https://github.com/conao3/rust-leanwake)** | Type-class flame graphs / slowest proofs | Built into `leanprof elab` (hierarchical `Meta.synthInstance` flame graphs with backtracking failure ratios, `--two-pass` ranking, chronological timelines, and `--firefox` export). |
| **[samply](https://github.com/mstange/samply) / `perf` / [radar](https://github.com/leanprover/radar)** | Native CPU sampling / CI tracking | `leanprof sample` wraps `samply`, demangles Lean names back to `file:line`, reconstructs deep-recursion stacks truncated by Linux `perf` (1.2 pp error vs. samply's 14.8 pp), and exports `radar`-compatible JSONL (`export-radar`). |

None of the other tools inspect Lean's reference-counting layer: non-exclusive array and string copies, failed constructor reuse, IR root-cause attribution, or retained heap walks (`run --retained`).

## What leanprof still cannot see

Lean emits C without `#line` directives, so runtime copies and allocations are attributed per declaration; `explain` recovers Lean line numbers by matching the generated C against source text and prints its confidence level. Instrumented timing (`profile!`, `run --auto`) subtracts calibrated probe overhead (within 0.98–1.06× of uninstrumented totals on real workloads), but still over-reports 1 ns leaf functions by 3–5× — use `leanprof sample` for CPU share on tiny functions.

Allocations made inside `libleanrt` itself rather than compiled Lean code are invisible from outside. Fixing both that and exact line numbers cleanly requires small optional hooks in Lean core; we opened an upstream proposal in [leanprover/lean4#17178](https://github.com/leanprover/lean4/issues/17178). On platforms, `leanprof` is tested on macOS arm64/x86-64 and Linux x86-64/arm64 (Lean 4.34+); Windows works through WSL 2 for now.

## Try it

Prebuilt binaries are on [GitHub Releases (`v0.2.1`)](https://github.com/lambdaclass/leanprof/releases/tag/v0.2.1), or `install.sh --source` builds from scratch:

```sh
curl -sSfL https://raw.githubusercontent.com/lambdaclass/leanprof/main/scripts/install.sh | sh

cd your-lean-project
leanprof run yourapp -- your-args
leanprof explain
leanprof elab --project --heartbeats
leanprof html
```

- Repository: [github.com/lambdaclass/leanprof](https://github.com/lambdaclass/leanprof)
- Documentation and benchmarks: [lambdaclass.github.io/leanprof](https://lambdaclass.github.io/leanprof/)
- Live Mathlib v4.35.0 Explorer (all 8,624 modules): [Mathlib Explorer](https://lambdaclass.github.io/leanprof/docs/profiles/mathlib-v4.35.0-all/index.html)
- Client-side JSON report viewer: [lambdaclass.github.io/leanprof/viewer](https://lambdaclass.github.io/leanprof/viewer/)
