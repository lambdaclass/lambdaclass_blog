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

A few months ago we rewrote the tokenizer in [lean-compiler-backend](https://github.com/unbalancedparentheses/lean-compiler-backend), a QBE-compatible compiler backend written in Lean 4. The old loop kept its state in seven `let mut` variables, and the generated code allocated seven cells for every byte of input. That looked like an easy win. We changed the loop to pass its state through its arguments and to read bytes in place with `getUTF8Byte`.

The new tokenizer produced byte-for-byte identical output. It was also 30 times slower.

The culprit was a helper defined above a chain of branches:

```lean
let flush := ... tokens.push ...
```

When `push` ran, the other branches still held a reference to `tokens`. Lean could no longer update the array in place, so every push copied all the tokens collected so far into a new buffer. On zlib's `crc32` alone, that came to 91,020 copies and 6.84 GiB of memory moved. Once we moved the push into the branches that actually flushed, the copies went away, and allocations across the whole program fell by 28%.

A sampling profiler would have shown us time going into `lean_copy_expand_array`. What we actually needed was a count of the copies and the line of Lean keeping the extra reference alive. We built [leanprof](https://github.com/lambdaclass/leanprof) to get both.

## Why one extra reference costs so much

Lean values are immutable as far as your program can tell, but the runtime is allowed to reuse their storage. If an array has a single owner, an update can usually happen in place. If anything else still points at it, the old version has to survive, and the runtime makes a copy.

It's easy to write this bug on purpose:

```lean
def buildWithHistory (n : Nat) : Array Nat × Array (Array Nat) := Id.run do
  let mut acc : Array Nat := Array.mkEmpty 0
  let mut history : Array (Array Nat) := #[]
  for i in [0:n] do
    history := history.push acc
    acc := acc.push i
  return (acc, history)
```

`history` keeps every version of `acc`, so each push to `acc` has to copy it first. Each copy is a little longer than the last, and the total grows quadratically. Our tokenizer did nothing this obvious. A helper binding was enough.

## What leanprof does

`leanprof run` takes a Lake target, recompiles its generated C, and wraps runtime operations such as `lean_array_push` so it can count copies and the bytes they move. The instrumented build lives in `.lake/leanprof/build`. That wasn't our first design. An earlier version swapped object files inside the normal build directory and sometimes left broken builds behind, so we dropped it.

After a run, `leanprof explain` reads the generated C in `.lake/build/ir/`. It follows each copying push back to the reference-count increment (`lean_inc`) that caused it, then prints the matching Lean lines next to the C. When the extra reference comes from a caller, `leanprof explain --why EXE` records reference-count increments at runtime instead.

## Removing copies can still add allocations

The same compiler had another one in `CFG.build`, which updated an array of successor lists like this:

```lean
successors.set! i (successors[i]!.push target)
```

The outer array was still holding the inner one while `push` updated it. We measured 121,054 copies.

Switching to `Array.modify` got rid of them, but our first patch made total allocations worse. We were updating `successors` and `predecessors` in the same loop, which stopped Lean from reusing the pair that carried the loop's state. `leanprof run --allocs` caught the increase. Filling `predecessors` in a second pass fixed both problems. If we had only been counting copies, we would have called the first patch done.

## A profiler with the same problem

While benchmarking profiling overhead, we ran leanprof on [LeanProfiler](https://github.com/lean-dojo/LeanProfiler). Its cost per recorded span grew with its event log, from 4.6 µs to 88.5 µs. By 4,000 spans, `completeSpan` had copied about 61 MiB of arrays.

The events lived in a global `Std.Mutex`. Lean marks objects shared across threads as multi-threaded, and those objects can't be updated in place, even when only one reference is left. Holding the lock didn't make the event array reusable. Every new span copied all the earlier ones, so the profiler's own bookkeeping grew quadratically.

We ran into similar surprises in other Lean projects: SQLite's global memory-stats mutex in [doc-gen4](https://lambdaclass.github.io/leanprof/docs/case-studies/doc-gen4.html), JSON pretty-printing inside a binary-search comparator in [Verso](https://lambdaclass.github.io/leanprof/docs/case-studies/verso.html), and 758,544 allocations in Lake's `Package.findModule?` ([leanprover/lean4#17179](https://github.com/leanprover/lean4/issues/17179)).

## Finding expensive proofs

Compiled code isn't the only thing that can be slow. Proofs take time to elaborate too. `leanprof elab --project --heartbeats` measures Lean's internal heartbeat counter instead of wall time. Heartbeats aren't perfectly identical between runs, but they hold much steadier on a busy machine. Across two runs of Batteries, the totals differed by about two parts per million, which is small enough to compare changes that wall-clock noise would hide.

The profile also records which definitions Lean unfolded and which instances it tried. In Batteries, it caught `Std.Iterator.IsPlausibleStep` being unfolded 24,369 times inside `RBTree` proofs that never mention iterators.

Then we ran it on all 8,624 modules of Mathlib `v4.35.0` and published the results as the [Mathlib Explorer](https://lambdaclass.github.io/leanprof/docs/profiles/mathlib-v4.35.0-all/index.html). You can start at a module and drill down to individual declarations and term or tactic ranges.

![Mathlib v4.35.0 Explorer showing 262 GHB across 8,624 modules](/images/2026/leanprof-profiling-lean-4-programs-and-proofs/mathlib-explorer.png)

## Eight slow `rfl` lemmas

In `FourierTransform.lean`, one of the slowest files, eight one-line `rfl` lemmas stood out (along with similar `Lp` binders in `LpSpace.lean`). It's hard to imagine a cheaper proof than `rfl`, and in fact the proofs weren't the problem. The cost came earlier, while Lean was elaborating the statements. Their `Lp` types left the measure implicit through an `autoParam`, a default filled in by a tactic. While that default was still unresolved, coercion checking kept unfolding the `Lp` quotient.

Passing `(volume : Measure V)` explicitly cut heartbeats by roughly 69% and 46% in the two files.

Our profile used Lean `v4.35.0`, and Mathlib had moved on to `v4.37.0-rc2`, so we had to check whether those costs still existed. They did. On `v4.37.0-rc2`, Mathlib's Radar bot measured a 49.8% instruction reduction (−34.4G) on `FourierTransform.lean` and 42.5% (−9.0G) on `LpSpace.lean` for [the patch](https://github.com/leanprover-community/mathlib4/pull/47317).

Our second patch helped much less on the newer version. In `EllipticCurve/Projective/Formula.lean`, giving exponents an explicit natural-number type, as in `^ (2 : ℕ)`, avoided repeated instance searches and cut heartbeats by about 55% on the profiled version. On `v4.37.0-rc2`, the version Mathlib's master branch used when we checked, Radar measured only a 2.58% instruction reduction. [Lean had already fixed the quadratic retry](https://github.com/leanprover/lean4/pull/15863), so we closed that PR.

## How it compares to other Lean tools

Other Lean 4 profilers each cover one part of the stack.

Compared to [LeanProfiler](https://github.com/lean-dojo/LeanProfiler), leanprof needs no source edits (`--auto`), costs nanoseconds per probe instead of microseconds, and sees copies and allocations.

On Batteries, the parallel `leanprof elab --project` run took 17 s versus 103–152 s with [lean-source-profiler](https://github.com/Vilin97/lean-source-profiler). It also records repeatable heartbeats alongside exact source ranges. lean-source-profiler's compact mode is slightly lighter on files with many small `match` terms.

For microbenchmarks, leanprof's paired regression checks caught 2% slowdowns cleanly where [LeanBench](https://github.com/alok/LeanBench) had false positives. For builds, it adds per-module peak RSS on top of [lakeprof](https://github.com/Kha/lakeprof)-style critical paths.

The full benchmark notes are in [bench/RESULTS.md](https://github.com/lambdaclass/leanprof/blob/main/bench/RESULTS.md) and [the compile-time comparison](https://github.com/lambdaclass/leanprof/blob/main/docs/case-studies/compile-time-vs-lean-source-profiler.md).

## What it can't do yet

Lean emits C without `#line` directives, so `explain` has to match C back to Lean heuristically. Allocations inside `libleanrt` are invisible to external instrumentation, and we've proposed optional upstream hooks in [leanprover/lean4#17178](https://github.com/leanprover/lean4/issues/17178). Instrumentation also distorts timings for very short functions, so use `leanprof sample` for those. On Windows, it runs through WSL 2.

## Trying it

To profile a Lake executable:

```sh
curl -sSfL https://raw.githubusercontent.com/lambdaclass/leanprof/main/scripts/install.sh | sh

cd your-lean-project
leanprof run yourapp -- your-args
leanprof explain
```

For proof elaboration:

```sh
leanprof elab --project --heartbeats
leanprof html
```

The [documentation](https://lambdaclass.github.io/leanprof/) covers allocation counters, build memory, CI comparisons, and the client-side [Report Viewer](https://lambdaclass.github.io/leanprof/viewer/).
