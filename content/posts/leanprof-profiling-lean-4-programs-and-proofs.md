+++
title = "Why our Lean 4 rewrite was 30x slower"
date = 2026-12-13
path = "leanprof-profiling-lean-4-programs-and-proofs"
slug = "leanprof-profiling-lean-4-programs-and-proofs"
description = "One stray reference in a Lean 4 tokenizer silently copied 6.84 GiB of arrays. We built leanprof to catch silent copies, allocations, build memory, and slow proofs across real Lean projects and all 8,624 modules of Mathlib."

[taxonomies]
tag = ["Programming Languages", "Performance"]

[extra]
authors = ["LambdaClass"]
feature_image = "/images/2026/leanprof-profiling-lean-4-programs-and-proofs/mathlib-explorer.png"
math = false
+++

A few months ago we rewrote the tokenizer in [lean-compiler-backend](https://github.com/unbalancedparentheses/lean-compiler-backend), a QBE-compatible compiler backend we wrote in Lean 4. The old version was a `for c in source` loop with seven `let mut` variables. Lean compiled that into a `WellFounded.opaqueFix₃` loop allocating seven small cells per input byte, about 4 million allocations to tokenize 562 KB of zlib.

We replaced it with a loop that carried its state in function arguments and read bytes in place with `getUTF8Byte`. The output was byte-for-byte identical, and the new tokenizer was 30 times slower.

Nothing in the code looked quadratic. We had written a small helper binding above a chain of branches:

```lean
let flush := ... tokens.push ...
```

Because `tokens` was still used in the other branches, its reference count was 2 when `push` ran. Lean lets you mutate an `Array` in place only when nothing else points to it. Whenever the reference count is greater than 1, `lean_array_push` allocates a fresh buffer and copies the entire array first. On zlib's `crc32` alone, that single binding copied the token array 91,020 times, moving 6.84 GiB of memory. Moving the push inside the branches that actually flushed dropped copies to zero and cut whole-program allocations by 28% (from 11.9M down to 8.6M).

When you run `perf` or `samply` on a bug like that, you see time inside `lean_copy_expand_array`. Demangling the symbols gets you to the function name, maybe. It does not tell you how many copies happened, how many bytes moved, why the array was not exclusive, or which line of your Lean code took the extra reference.

We built [leanprof](https://github.com/lambdaclass/leanprof) (`v0.2.1`) because we kept running into problems like this in Lean 4 programs, proofs, and Lake builds.

## How silent copies happen and how leanprof catches them

Lean values are immutable in the surface language, and its Perceus reference counting makes `Array.push`, `String.push`, and `ByteArray.push` amortized O(1) as long as the value has a single owner on a single thread. Break that condition by accident and a linear loop turns quadratic, with no compiler warning and no change in syntax.

Here is the smallest example (`Examples/CopyBug.lean`):

```lean
def buildWithHistory (n : Nat) : Array Nat × Array (Array Nat) := profile! "buildWithHistory" Id.run do
  let mut acc : Array Nat := Array.mkEmpty 0
  let mut history : Array (Array Nat) := #[]
  for i in [0:n] do
    history := history.push acc
    acc := acc.push i
  return (acc, history)
```

If you open the generated C in `.lake/build/ir/`, the loop body looks like this:

```c
lean_inc(v_fst_30_);
v___x_35_ = lean_array_push(v_snd_31_, v_fst_30_);
lean_inc(v_i_26_);
v___x_36_ = lean_array_push(v_fst_30_, v_i_26_);
```

`v_fst_30_` is `acc`. The `lean_inc` gives `history` a reference right before `acc.push i` runs, so iteration `i` copies `i` elements.

When you run `leanprof run` on a Lake target, it recompiles the generated C with macro shims (`-Dlean_array_push=leanprof_array_push` and similar) and links a small C runtime. An earlier version of `leanprof` swapped object files inside `.lake/build` and put the normal ones back afterwards. That turned out to be a bad idea: interrupted runs, `--no-deps`, Lake's artifact cache, and cross-device renames all found ways to leave a dependency broken with `undefined symbol: leanprof_dec_ref_cold`. We ripped the swap logic out. Instrumented builds now live in `.lake/leanprof/build` and never touch a project's normal build directory.

On `copybug -- 2000`, `leanprof run` prints:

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

Then `leanprof explain` reads the C in `.lake/build/ir/`, walks back from the copying `lean_array_push` to the `lean_inc` that bumped the refcount, and maps both to the Lean source lines with the C lines as evidence:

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

That static pass works when both the increment and the push live in the same function. When the extra reference comes from a caller, `leanprof explain --why EXE` wraps `lean_inc` at runtime to record where copied objects last picked up a second owner.

## What turned up in real Lean codebases

Once the shims worked, we ran `leanprof` on existing Lean 4 projects without modifying their code. A few findings stood out because we would never have guessed them by reading the source.

### A profiler that accidentally went quadratic

While benchmarking `leanprof` against [LeanProfiler](https://github.com/lean-dojo/LeanProfiler), we noticed LeanProfiler's per-span overhead started at 4.6 µs and grew to 88.5 µs as a run got longer. Running `leanprof run` on LeanProfiler itself showed why in one shot: at 4,000 spans, `completeSpan` made 8,002 array copies (61.1 MiB).

LeanProfiler stores its event array inside a global `Std.Mutex`. In Lean's runtime, any value reachable from more than one thread gets marked multi-threaded (`m_rc == 0`) and is never updated in place again, even when only one pointer refers to it. Every recorded span was copying every span recorded before it.

### A copy fix that added 59,514 allocations

In `lean-compiler-backend`'s `CFG.build`, `leanprof explain` caught `successors.set! i (successors[i]!.push target)` copying inner arrays 121,054 times because `successors` still held element `i` during the push. Replacing `set!` with `Array.modify` takes the element out first.

Our first patch updated both `successors` and `predecessors` inside the same loop. When we checked it with `leanprof run --allocs`, copies dropped, and total allocations went *up* by 59,514. The pair carrying both arrays through the loop had stopped hitting Lean's constructor reuse pass. Filling `predecessors` in a second pass got rid of both. In the same compiler, `Parser.peek` returned `Option String` through `StateT` over `Except`, three heap allocations per peek (910,550 in total); inlining it and adding `peekIs` dropped those to zero.

### `doc-gen4` and `Verso`: SQLite mutexes and JSON in a binary search

Running `leanprof sample` and `leanprof run` on [doc-gen4](https://github.com/leanprover/doc-gen4) (generating docs for Lean's `Std`, 50,979 constants across 494 modules) found three unrelated bottlenecks. In the first pass (`genCore`, 68 s), 59% of the time went to `computeEquations?` realizing equation lemmas that the HTML renderer later drops if they are too big, while `DocGen4.Process.process` copied module member arrays 29,026 times (69.9 MiB). In the second pass (`fromDb`), 66% of CPU time was a single SQL query (`getContainedNames`) doing a quadratic range self-join per module instead of sorting ranges once in Lean. Another 12.7% of total CPU was 20 parallel rendering tasks stalling in `sqlite3_mutex_enter` inside `sqlite3Malloc`. Every task had its own connection, but SQLite tracks global memory statistics behind a mutex unless compiled with `-DSQLITE_DEFAULT_MEMSTATUS=0`, and `leansqlite` did not pass that flag.

[Verso](https://github.com/leanprover/verso) (Lean's official manual generator) had a similar surprise. In its user guide render, 23% of total CPU time was inside `Index.addEntry.cmpEntry`, almost all of it in `Std.Format.pretty`. `Array.binInsert` was comparing index entries with the same id via `toString e1 < toString e2`, pretty-printing both JSON trees on every comparison of a binary search. At compile time, a three-line function (`renderTaggedInMeta`) cost 125M heartbeats (15% of four modules, all in code generation) because calling SubVerso's monad-polymorphic `renderTagged` with eight instance arguments forced the compiler to re-specialize the whole function for `ReaderT Context MetaM`.

We saw the same patterns on other Lean projects too. On [Concrete](https://github.com/lambdaclass/concrete) (our systems language whose compiler is written in Lean 4), a single `filterMap` in `elabModule` did 979,199 string copies and failed 2.93M constructor reuse checks, and `xs := xs ++ [x]` loops put `List.reverseAux` at 9.2% of self CPU. On [lean-regex](https://github.com/pandaman64/lean-regex), a `List` work stack in the Pike VM caused 204.9M allocations (15 per input character), and one unspecialized `Strategy` parameter caused 13.7M indirect closure calls (`lean_apply_3`). The full numbers are in the [case studies](https://lambdaclass.github.io/leanprof/docs/case-studies/lean-compiler-backend.html).

### Profiling Lake itself

With `leanprof run --core --allocs` (which uses `objcopy` to rewrite symbol references in copies of Lean's precompiled `Init`, `Std`, and `Lean` archives), we profiled a no-op `lake build` on a 3,709-module Mathlib project. Lake's job queue did 3,700 array copies (5.4 MiB) between monitor drains. `Lake.Package.findModule?` made 758,544 allocations (22% of Lake's own) because `self.leanLibs` allocated a fresh array of `ConfigTarget`s on every import lookup. Up-to-date modules were `stat`ed 35 times each (131,215 `stat` calls).

Four small patches (caching the existence check, scanning `targetDecls` directly, switching the job queue to a list, and using `posix_spawnp`) cut the no-op build by 19%, from a median of 1.583 s down to 1.285 s across 20 interleaved runs. All seven candidate patches are in [docs/upstream/lean4](https://github.com/lambdaclass/leanprof/tree/main/docs/upstream/lean4) and tracked in [leanprover/lean4#17179](https://github.com/leanprover/lean4/issues/17179).

## Compile time: Batteries and all 8,624 modules of Mathlib

Compile-time profiling in Lean usually starts with `set_option trace.profiler true`, which prints wall-clock times for one file at a time. Wall clock is hard to compare because it moves by 15–50% whenever other cores are busy.

Lean also tracks heartbeats, an internal counter of elaboration work. Across two runs of all 195 modules of Batteries (~1.5 billion heartbeats), `leanprof elab --project --heartbeats` differed by 3,394 heartbeats total, about 2 parts in a million. That is stable enough to diff on every pull request.

`leanprof elab` runs modules in parallel through an in-process driver. It splits each declaration into elaboration, kernel, compiler, and linter cost, records exact `line:col` spans for terms and tactics, collects repeated work across files, and sums `isDefEq` unfolds, `whnf`, `simp`, and `Meta.synthInstance` back to the definition that triggered them.

On Batteries `v4.35.0`, profiling all 195 modules took 17 s on 18 cores (a clean `lake build` took 13.3 s). Nearly a quarter of all heartbeats went to `decreasing_tactic` (14.4%) and `get_elem_tactic` (9.7%). The definitions table also caught `Std.Iterator.IsPlausibleStep` (`Init/Data/Iterators/Basic.lean:375`) being unfolded 24,369 times across 69 declarations, mostly inside `RBTree` proofs that never mention iterators at all: termination proofs were unifying through the iterator step relation.

We then ran `leanprof elab --heartbeats` across all 8,624 modules of Mathlib `v4.35.0` (commit `56a005855e`): 261.55 G heartbeats total (82.5% elaboration, 11.4% linters, 4.18% kernel, 1.93% compiler), 532,932 declarations with cost, and 2,262,367 exact term and tactic ranges.

Nobody wants to open a 200 MB HTML file in a browser, so `leanprof html --site` writes a small index plus one `.json.gz` chunk per module, decompressed on demand with `DecompressionStream`. You can browse all 8,624 modules live in the [Mathlib v4.35.0 Explorer](https://lambdaclass.github.io/leanprof/docs/profiles/mathlib-v4.35.0-all/index.html) (press `/` to jump to any file).

![Mathlib v4.35.0 Explorer showing 262 GHB across 8,624 modules](/images/2026/leanprof-profiling-lean-4-programs-and-proofs/mathlib-explorer.png)

Looking through the 20 slowest files turned up two straightforward patches, and opening both upstream gave us a useful reality check.

The first was in `Analysis/Fourier/FourierTransform.lean` and `LpSpace.lean` ([Mathlib PR #47317](https://github.com/leanprover-community/mathlib4/pull/47317)). Eight one-line `rfl` lemmas were burning 37–63 M heartbeats each. The definitions table pointed at `MeasureTheory.AEEqFun` (360 M across those 8 lemmas), and the repeated-work table showed `↥(Lp E 1 ?m) =?= ↥(Lp E 1 volume)` running 68 times (131 M). In `(f : Lp (α := V) E 1)`, the measure is an `autoParam` (`by volume_tac`). Looking into Lean's `src/Lean/Elab/App.lean`, `optParam` substitutes its default value immediately, whereas `autoParam` inserts a deferred synthetic tactic metavariable that stays non-assignable until the end of the declaration header. Every coercion in the statement tried to unify `?m` with `volume`, unfolded the `Lp` quotient, and failed with `stuckMVar`. Writing `(volume : Measure V)` explicitly cut `FourierTransform.lean` by 68.8% (526.4 M to 164.3 M heartbeats) and `LpSpace.lean` by 46.3% (107.8 M to 57.9 M). When Mathlib's Radar benchmark bot ran the PR on Lean `v4.37.0-rc2`, it confirmed a 49.82% instruction drop (−34.4G) on `FourierTransform.lean` and 42.52% (−9.0G) on `LpSpace.lean`.

The second was in `AlgebraicGeometry/EllipticCurve/Projective/Formula.lean`. On `v4.35.0`, two plain polynomial definitions (`negDblY` and `dblX`, not even proofs) cost ~150 M heartbeats each because bare `^ 2` and `^ 3` triggered 11,309 `instHPow` retries. Typing them as `^ (2 : ℕ)` cut the file by 55.3% (441 M to 197 M, 8.2 s to 2.6 s). When we opened that patch against current Mathlib `master` (`v4.37.0-rc2`), Radar showed only −2.58%. Checking Lean's commit history explained why: [leanprover/lean4#15863](https://github.com/leanprover/lean4/pull/15863) had already fixed the quadratic retry of stuck type-class problems in the elaborator. We closed the PR; fixing the elaborator is much better than cluttering polynomials with `: ℕ`.

We also noticed that across those 20 slowest Mathlib files on `v4.35.0`, 252 declarations wrapped in `set_option backward.isDefEq.respectTransparency false in` accounted for 25.6% of total heartbeats (2.34 G of 9.15 G), including 560 M of `Modules/Tilde.lean`'s 879 M.

## Exact regression checks in CI (and catching fake speedups)

Timing benchmarks on shared CI runners tend to generate false alarms. Shared copies, allocation counts, call counts, and heartbeats do not depend on noisy neighbors.

In tests, `expectNoCopies` fails if a shared copy happens:

```lean
let r ← (expectNoCopies (pure (linear 100)) |>.toBaseIO)
```

In CI, `leanprof compare base.json new.json` exits 1 if shared copies increase at any site, total allocations grow, a scope's call count changes, or a declaration's heartbeats rise by more than 1% and 1,000. Our GitHub Action (`lambdaclass/leanprof@main`) profiles base and head on the same runner and posts the diff on the pull request.

For automated optimization loops (`leanprof experiment` and agents calling `leanprof mcp`), we added one Lean-specific check. The cheapest fake speedup in Lean is dropping a proof obligation, slipping in a `sorry`, or adding an axiom. Before `leanprof experiment` measures speed, it runs a proof-preservation audit and refuses any change that alters theorem statements, adds axioms, or removes tests.

For parallel builds that OOM in CI, `leanprof build-memory` records peak RSS per `lean` process, critical path, slack, and DAG-aware safe `-j` limits for a RAM budget. Any JSON report can be opened locally with `leanprof html`, in VS Code, or in our client-side [Report Viewer](https://lambdaclass.github.io/leanprof/viewer/) (nothing is uploaded).

## How leanprof compares to other Lean 4 tools

Most existing Lean 4 profiling tools target one part of the stack. We ran head-to-head benchmarks against them ([full results](https://github.com/lambdaclass/leanprof/blob/main/bench/RESULTS.md), [compile-time comparison](https://github.com/lambdaclass/leanprof/blob/main/docs/case-studies/compile-time-vs-lean-source-profiler.md)):

| Tool | What it does | Measured comparison with `leanprof` |
|---|---|---|
| [LeanProfiler](https://github.com/lean-dojo/LeanProfiler) | Manual runtime spans and Perfetto traces | Requires editing source and costs 4.6 µs per span at first, rising to 88.5 µs as its `Std.Mutex` array copies. `leanprof` probes cost 5–8 ns on Apple Silicon (23 ns on Linux), work without code edits (`--auto`), and report copies, allocations, and IR causes. |
| [lean-source-profiler](https://github.com/Vilin97/lean-source-profiler) | Exact source-range compile profiling | Sequential whole-project runs took 103–152 s on Batteries vs. 17 s in parallel with `leanprof elab --project`. Detailed mode is 1.3–1.9× slower per file and records wall time only (no deterministic `--heartbeats`, cross-file repeated work, or CI diffs). Its compact mode is slightly lighter on files with many small `match` expressions (`RBTree/WF.lean`), where `leanprof` keeps `trace.profiler` on to separate kernel, compiler, and linter cost. |
| [LeanBench](https://github.com/alok/LeanBench) | In-Lean benchmark suites | Requires benchmark code inside the project. On paired regression tests, `leanprof measure-pair` caught 2% slowdowns 5/5 times with 0/120 false positives, vs. 0/5 and 21/120 at a 5% threshold. `leanprof` also reads and writes LeanBench JSON. |
| [lakeprof](https://github.com/Kha/lakeprof) | Lake build critical paths | `leanprof build-memory` covers critical paths, slack, rebuild impact, `-j` scaling, and Perfetto/DOT exports, and adds per-module peak RSS, DAG-aware safe `-j` limits, and a Gantt view. |
| [FlameTC](https://github.com/hargoniX/Flame) & [rust-leanwake](https://github.com/conao3/rust-leanwake) | Type-class flame graphs / slowest proofs | Built into `leanprof elab` (`Meta.synthInstance` flame graphs with failure ratios, `--two-pass` ranking, chronological timelines, and `--firefox` export). |
| [samply](https://github.com/mstange/samply) / `perf` / [radar](https://github.com/leanprover/radar) | Native CPU sampling / CI tracking | `leanprof sample` wraps `samply`, demangles Lean names to `file:line`, reconstructs deep-recursion stacks truncated by Linux `perf` (1.2 pp error vs. samply's 14.8 pp), and exports `radar` JSONL (`export-radar`). |

None of the other tools inspect Lean's reference-counting layer: non-exclusive array and string copies, failed constructor reuse, IR root causes, or retained heap walks (`run --retained`).

## Current limitations

Lean emits C without `#line` directives, so runtime copies and allocations resolve to declarations rather than individual lines; `explain` recovers Lean lines by matching the generated C against source text and reports its confidence level. Instrumented timing (`profile!`, `run --auto`) subtracts calibrated probe overhead and lands within 0.98–1.06× of uninstrumented totals on real workloads, but still over-reports 1 ns leaf functions by 3–5× (use `leanprof sample` for CPU share on tiny functions).

Allocations inside `libleanrt` itself are invisible from outside. Fixing both that and exact line numbers cleanly needs small optional hooks in Lean core, which we proposed in [leanprover/lean4#17178](https://github.com/leanprover/lean4/issues/17178). `leanprof` is tested on macOS arm64/x86-64 and Linux x86-64/arm64 (Lean 4.34+); Windows works through WSL 2 for now.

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
- Docs and benchmarks: [lambdaclass.github.io/leanprof](https://lambdaclass.github.io/leanprof/)
- Live Mathlib v4.35.0 Explorer (8,624 modules): [Mathlib Explorer](https://lambdaclass.github.io/leanprof/docs/profiles/mathlib-v4.35.0-all/index.html)
- Client-side JSON report viewer: [lambdaclass.github.io/leanprof/viewer](https://lambdaclass.github.io/leanprof/viewer/)
