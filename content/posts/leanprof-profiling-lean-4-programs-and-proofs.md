+++
title = "Why our Lean 4 rewrite was 30x slower"
date = 2026-12-13
path = "leanprof-profiling-lean-4-programs-and-proofs"
slug = "leanprof-profiling-lean-4-programs-and-proofs"
description = "One stray reference in a Lean 4 tokenizer silently copied 6.84 GiB of arrays. How we found it with leanprof, and what turned up when we ran it on LeanProfiler, Batteries, and all 8,624 modules of Mathlib."

[taxonomies]
tag = ["Programming Languages", "Performance"]

[extra]
authors = ["LambdaClass"]
feature_image = "/images/2026/leanprof-profiling-lean-4-programs-and-proofs/mathlib-explorer.png"
math = false
+++

A few months ago we rewrote the tokenizer in [lean-compiler-backend](https://github.com/unbalancedparentheses/lean-compiler-backend), a QBE-compatible compiler backend written in Lean 4. Its loop used seven `let mut` variables, and the generated code allocated seven cells per byte of input.

We replaced it with a loop that passed state through its arguments and read bytes in place with `getUTF8Byte`. The output was byte-for-byte identical. The new version was 30 times slower.

The problem was a helper defined above a chain of branches:

```lean
let flush := ... tokens.push ...
```

When `push` ran, `tokens` still had another reference alive in the other branches. Lean could no longer update the array in place. Each push copied the accumulated tokens into a new buffer.

On zlib's `crc32` alone, that meant 91,020 copies, moving 6.84 GiB. Moving the push into the branches that actually flushed eliminated those copies. Across the whole program, allocations fell by 28%.

A sampling profiler could point us at `lean_copy_expand_array`, but we also needed to count copies and find the code keeping the extra reference alive. We built [leanprof](https://github.com/lambdaclass/leanprof) to investigate that.

## Where the extra reference comes from

Lean values are immutable at the language level, but the runtime can reuse their storage. An array with a single owner can usually be updated in place. Keep another reference to it, and an update has to preserve the old version.

This example does that deliberately:

```lean
def buildWithHistory (n : Nat) : Array Nat × Array (Array Nat) := Id.run do
  let mut acc : Array Nat := Array.mkEmpty 0
  let mut history : Array (Array Nat) := #[]
  for i in [0:n] do
    history := history.push acc
    acc := acc.push i
  return (acc, history)
```

`history` retains each version of `acc`. The next push therefore copies the array, and the total copying grows quadratically. In the tokenizer, a helper binding kept the second reference alive.

`leanprof run` recompiles a Lake target's generated C with wrappers around runtime operations such as `lean_array_push`. These count copies and the bytes moved. The instrumented build lives in `.lake/leanprof/build`. An earlier version swapped object files in the normal build directory and sometimes left broken builds behind; we abandoned that approach.

After a run, `leanprof explain` reads the generated C in `.lake/build/ir/`. It traces a copying push back to the reference-count increment, `lean_inc`, and reports the corresponding Lean lines alongside the C evidence. If the extra reference comes from a caller, `leanprof explain --why EXE` records reference-count increments at runtime.

## Removing copies can still add allocations

In the same compiler, `CFG.build` updated an array of successor lists like this:

```lean
successors.set! i (successors[i]!.push target)
```

The outer array still held the inner array while `push` updated it. We measured 121,054 copies.

Switching to `Array.modify` removed them, but our first patch made total allocations worse. We updated `successors` and `predecessors` in one loop, which prevented reuse of the pair carrying the loop's state. `leanprof run --allocs` caught the increase.

Filling `predecessors` in a second pass removed both costs. Counting only copies would have made the first patch look finished.

We also ran leanprof on [LeanProfiler](https://github.com/lean-dojo/LeanProfiler) while benchmarking profiling overhead. Its cost per recorded span grew with the event log, from 4.6 µs to 88.5 µs. At 4,000 spans, `completeSpan` had copied about 61 MiB of arrays.

The events lived in a global `Std.Mutex`. Lean marks objects shared across threads as multi-threaded, and they remain ineligible for in-place updates even if only one reference remains. Taking the mutex did not make the event array reusable. Recording a span copied the earlier events, so the profiler's own bookkeeping grew quadratically.

We ran into similar surprises on other Lean projects, including SQLite's global memory-stats mutex in [doc-gen4](https://lambdaclass.github.io/leanprof/docs/case-studies/doc-gen4.html), JSON pretty-printing inside a binary-search comparator in [Verso](https://lambdaclass.github.io/leanprof/docs/case-studies/verso.html), and 758,544 allocations in Lake's `Package.findModule?` ([leanprover/lean4#17179](https://github.com/leanprover/lean4/issues/17179)).

## Finding expensive proofs

For elaboration, `leanprof elab --project --heartbeats` measures Lean's internal heartbeat counter. It is much more repeatable than wall time on a busy machine: across two runs of Batteries, totals differed by about two parts per million. Heartbeats are not perfectly identical between runs, but that variation was small enough to compare changes that wall-clock noise could hide.

The profile also records which definitions Lean unfolded and which instances it tried. In Batteries, it caught `Std.Iterator.IsPlausibleStep` being unfolded 24,369 times inside `RBTree` proofs that never mention iterators.

We profiled all 8,624 modules of Mathlib `v4.35.0` and published the results in the [Mathlib Explorer](https://lambdaclass.github.io/leanprof/docs/profiles/mathlib-v4.35.0-all/index.html). You can drill down from a module to individual declarations and term or tactic ranges. This profile used Lean `v4.35.0`; the upstream checks below ran on `v4.37.0-rc2`, so we had to check whether the same costs were still present.

![Mathlib v4.35.0 Explorer showing 262 GHB across 8,624 modules](/images/2026/leanprof-profiling-lean-4-programs-and-proofs/mathlib-explorer.png)

Among the slowest files, eight one-line `rfl` lemmas in `FourierTransform.lean` and `LpSpace.lean` were expensive to elaborate. Their `Lp` types left the measure implicit through an `autoParam`, a default filled by a tactic. While that default remained unresolved, coercion checking repeatedly unfolded the `Lp` quotient. The costly work happened while elaborating the statements, before Lean reached the `rfl` proofs.

Passing `(volume : Measure V)` explicitly cut heartbeats by roughly 69% and 46% in the two files. On Lean `v4.37.0-rc2`, Mathlib's Radar bot measured a 49.8% instruction reduction (−34.4G) on `FourierTransform.lean` and 42.5% (−9.0G) on `LpSpace.lean` for [the patch](https://github.com/leanprover-community/mathlib4/pull/47317).

A second patch looked promising on the profiled version. In `EllipticCurve/Projective/Formula.lean`, giving exponents explicit natural-number types, such as `^ (2 : ℕ)`, avoided repeated instance searches and cut heartbeats by about 55%.

On Lean `v4.37.0-rc2`, the version used by Mathlib's master branch when we checked, Radar measured only a 2.58% instruction reduction. [Lean had already fixed the quadratic retry](https://github.com/leanprover/lean4/pull/15863), so we closed that PR.

## How it compares to other Lean tools

Other Lean 4 profilers each cover one part of the stack. Compared to [LeanProfiler](https://github.com/lean-dojo/LeanProfiler), `leanprof` needs no source edits (`--auto`), costs nanoseconds per probe instead of microseconds, and sees copies and allocations. Compared to [lean-source-profiler](https://github.com/Vilin97/lean-source-profiler), `leanprof elab --project` runs in parallel (17 s vs. 103–152 s on Batteries) and records repeatable heartbeats alongside exact source ranges, though lean-source-profiler's compact mode is slightly lighter on files with many small `match` terms. For microbenchmarks and build graphs, `leanprof` also includes paired regression checks (catching 2% slowdowns cleanly where [LeanBench](https://github.com/alok/LeanBench) had false positives) and per-module peak RSS on top of [lakeprof](https://github.com/Kha/lakeprof)-style critical paths. The full benchmark notes are in [bench/RESULTS.md](https://github.com/lambdaclass/leanprof/blob/main/bench/RESULTS.md) and [the compile-time comparison](https://github.com/lambdaclass/leanprof/blob/main/docs/case-studies/compile-time-vs-lean-source-profiler.md).

## Limits and a first run

Source attribution still has limits. Lean emits C without `#line` directives, so `explain` matches C back to Lean heuristically. Allocations inside `libleanrt` remain invisible to external instrumentation (we proposed optional upstream hooks in [leanprover/lean4#17178](https://github.com/leanprover/lean4/issues/17178)). Instrumented timings also distort very short functions; use `leanprof sample` for those. Windows support goes through WSL 2.

To profile a Lake executable:

```sh
curl -sSfL https://raw.githubusercontent.com/lambdaclass/leanprof/main/scripts/install.sh | sh

cd your-lean-project
leanprof run yourapp -- your-args
leanprof explain
```

For proof elaboration, run:

```sh
leanprof elab --project --heartbeats
leanprof html
```

The [documentation](https://lambdaclass.github.io/leanprof/) covers allocation counters, build memory, CI comparisons, and the client-side [Report Viewer](https://lambdaclass.github.io/leanprof/viewer/).
