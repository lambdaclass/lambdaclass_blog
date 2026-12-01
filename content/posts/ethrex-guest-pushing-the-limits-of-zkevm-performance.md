+++
title = "ethrex-guest: Pushing the Limits of zkEVM Performance"
date = 2026-12-01
path = "ethrex-guest-pushing-the-limits-of-zkevm-performance"
slug = "ethrex-guest-pushing-the-limits-of-zkevm-performance"
description = "Designing Ethereum execution from the ground up for provable computation. Introducing ethrex-guest, LambdaClass's standalone stateless validation guest."

[taxonomies]
tag = ["ethereum", "ethrex", "zero knowledge proofs"]

[extra]
authors = ["LambdaClass"]
feature_image = "/images/2026/ethrex-guest-banner.png"
math = false
+++

{{ ethrex_guest(part="styles") }}

<p><em>Designing Ethereum execution from the ground up for provable computation.</em></p><p>Today, we are introducing <a href="https://github.com/lambdaclass/ethrex/tree/main/crates/guest-program-v2">ethrex-guest</a>, a new Ethereum stateless validation guest program developed at LambdaClass and designed from the ground up for provable execution.</p><p>Using ZisK v1.4.0-alpha on a single NVIDIA RTX 5090, our new guest proved <strong>96% of a sample of 99 Ethereum mainnet blocks in under 12 seconds</strong>, with a median proving time of <strong>8.05 seconds</strong>. All 99 proofs were successfully verified.</p><p>Our guest also achieves the <strong>lowest aggregate ZisK TOTAL cost among the six guests evaluated</strong>, at every gas limit from 60M to 200M, while successfully validating all 4,891 benchmark cases. On the common set of workloads, our previous ethrex guest requires 2.52× our aggregate cost. We present a more detailed comparison with other guest implementations later in this article.</p><p>We achieved these results after a few weeks of development, building an entirely new implementation in Rust with approximately <strong>30,000 lines of core code</strong>, excluding tests and benchmarks.</p>

{{ ethrex_guest(part="proving") }}

<p>Our experience developing ethrex and optimizing its guest program led us to a fundamental observation: <strong>native execution and provable execution are different optimization problems.</strong> This motivated us to reconsider the architecture of our guest program from the ground up.</p><h2>Ethereum's zkEVM roadmap</h2>
<p>One of the most significant architectural changes on Ethereum's roadmap is the transition towards proof-based execution validation.</p>
<p>Today, Ethereum full nodes independently execute transactions and maintain the state necessary to verify the validity of blocks. As Ethereum scales, the computational and storage requirements associated with running these nodes increase.</p>
<p>Execution proofs allow us to decouple the cost of verifying execution from the cost of performing it. Nodes could validate the execution of an entire block by verifying a succinct cryptographic proof, substantially reducing their computational requirements.</p>
<p><a href="https://eips.ethereum.org/EIPS/eip-8025">EIP-8025 — Optional Execution Proofs</a> proposes an incremental step towards this vision. It introduces optional execution proof generation, propagation and verification alongside existing native execution validation, allowing the proving infrastructure to mature without changing consensus validity rules. A subsequent protocol upgrade could make execution proofs mandatory.</p>
<p>Achieving this vision requires efficient proving systems and highly optimized guest programs.</p>
<h2>What is a guest program?</h2>
<p>A guest program is the program whose execution we want to prove inside a zero-knowledge virtual machine (zkVM).</p>
<p>In Ethereum's case, the guest program receives an execution payload and the data necessary to validate it without maintaining the entire Ethereum state. This data is commonly referred to as an execution witness.</p>

{{ ethrex_guest(part="anatomy") }}

<p>The guest performs stateless validation of the payload according to Ethereum's execution rules. The zkVM's proving system produces a cryptographic proof of that computation. Improvements to zkVMs reduce the cost of proving computation, while improvements to guest programs reduce the amount of computational work required.</p>
<p>Both are fundamental to achieving real-time proving and scaling Ethereum L1.</p>
<h2>Our original approach</h2>
<p>When we initially designed ethrex's guest program, our goal was to reuse as much of our production execution client's code as possible.</p>
<p>We already had an implementation of Ethereum's execution rules, including our own EVM, LEVM, our Merkle Patricia Trie, cryptographic primitives and block validation logic. Reusing these components to build a stateless validator was a natural decision.</p>
<p>It minimized code duplication, allowed improvements to benefit both implementations, and simplified the process of keeping the guest up to date with Ethereum's evolving protocol.</p>
<p>As we spent more time optimizing our guest program, we encountered an increasing number of conflicting requirements. Some optimizations that improved performance inside a zkVM introduced performance regressions in native execution, and vice versa.</p>
<h2>The limitations of a shared implementation</h2>
<p>Modern CPUs and zkVMs have very different computational cost models. These differences influence how we design algorithms, represent data and organize computation.</p>

{{ ethrex_guest(part="environments") }}

<p>Our initial approach was to introduce environment-specific implementations within our shared codebase. Where necessary, we used conditional compilation to select the implementation appropriate for each execution environment.</p>
<p>Over time, this introduced additional complexity into the codebase, making it harder to understand, maintain and optimize.</p>
<p>This was increasingly inconsistent with one of ethrex's main design principles: simplicity.</p>
<p>We introduced abstractions to address some of these issues. One example was our <a href="https://github.com/lambdaclass/ethrex/pull/6276">Crypto trait</a>, which allowed the execution logic to remain independent of the underlying cryptographic implementations. This refactoring removed approximately 890 lines of duplicated, conditionally compiled code.</p>
<p>We also <a href="https://github.com/lambdaclass/ethrex/pull/6433">explored making our 256-bit integer implementation interchangeable</a>, allowing different zkVMs to select arithmetic implementations better suited to their respective architectures.</p>
<p>These abstractions gave us greater flexibility when optimizing individual components.</p>
<p>More fundamental components, such as the EVM and the trie, presented a different challenge. Their performance characteristics are influenced by their overall architecture, data structures, memory representation and algorithms. Further improvements increasingly required changes to the underlying architecture of these components.</p>
<h2>Beyond performance</h2>
<p>Sharing an implementation also introduced challenges unrelated to execution performance.</p>
<p>Ethereum's proving infrastructure is still evolving rapidly. zkVM toolchains, cryptographic libraries and their interfaces change frequently, and some dependencies are only available through specific Git revisions without stable releases.</p>
<p>Maintaining support for multiple zkVMs within the same codebase as a production execution client meant dealing with two ecosystems with very different maturity levels and release requirements.</p>
<p>This complicated dependency management, increased build complexity and, in some cases, <a href="https://github.com/lambdaclass/ethrex/pull/6896">prevented us from publishing ethrex's libraries to crates.io</a>.</p>
<p>It also created less obvious problems. In one instance, our ZisK guest contained several megabytes of unused native cryptographic code, <a href="https://github.com/lambdaclass/ethrex/pull/7573">preventing the construction of the emulators required for proving</a>.</p>
<p>As the environment-specific implementations grew, we found ourselves effectively maintaining two distinct implementations within the same codebase, each with its own performance requirements, dependencies and development constraints.</p>
<p><strong>So we decided to make that separation explicit.</strong></p>

{{ ethrex_guest(part="architecture") }}

<h2>Designing for provable execution from day one</h2>
<p>We started designing a new guest program from scratch, with a clearly defined scope: Ethereum stateless execution validation.</p>
<p>A dedicated implementation gave us the freedom to design every component around the computational cost of proving, from fundamental data structures to individual EVM instructions.</p>
<p>We chose ZisK as our first optimization target, while keeping the architecture open to other zkVMs.</p>
<h3>A zkVM-first EVM</h3>
<p>The EVM is one of the most important components to optimize, particularly for execution-heavy blocks.</p>
<p>Every EVM instruction translates into computation on the underlying zkVM. Reducing the overhead associated with each EVM opcode can significantly reduce the cost of proving an entire Ethereum block.</p>
<p>Our new EVM uses a threaded interpreter, allowing opcode handlers to transfer control directly to the next handler and reducing dispatch overhead.</p>
<p>It also combines common instruction sequences into specialized handlers. These handlers reduce intermediate reads and writes to the EVM stack while preserving the original EVM semantics, gas accounting and exceptional halting behavior.</p>
<p>The implementation takes advantage of ZisK's accelerated 256-bit arithmetic and memory operations wherever they provide measurable benefits. Memory access width and alignment also matter: even operations that appear equivalent in Rust can translate into substantially different costs in a zkVM.</p>
<h3>A trie designed for stateless execution</h3>
<p>An execution client maintains Ethereum's state across blocks. A stateless guest operates on the execution witness of an individual block.</p>
<p>The stateless execution model creates opportunities to simplify how state is represented, accessed and updated.</p>
<p>Our trie implementation operates directly on witness data, using an in-memory index and decoding the necessary trie nodes. Its data structures are specifically designed for the lifetime and access patterns of a single block.</p>
<p>At the end of execution, the trie computes the new state root from the accumulated block changes. By batching compatible updates, reusing unchanged commitments and avoiding unnecessary encoding and hashing, we reduce the work required to reconstruct the post-state root.</p>
<p>This is particularly important for real Ethereum blocks, where witness handling, trie traversal and hashing can represent a substantial fraction of the guest's computational cost.</p>
<h3>Memory as a first-class constraint</h3>
<p>In addition to execution costs, zkVMs impose strict limits on the memory available to guest programs.</p>
<p>Our implementation uses zero-copy input decoding, explicitly managed memory pools, reusable buffers and an explicit EVM frame stack. These decisions help reduce unnecessary allocations and give us greater control over peak memory usage.</p>

{{ ethrex_guest(part="memory") }}

<p>Across crafted benchmarks ranging from 60M to 200M gas, our guest's peak heap utilization remains below 21%. At 200M gas, our previous ethrex guest and reth reach 99.0% and 93.4% respectively, and both encounter heap exhaustion on additional workloads. Our new guest successfully validates every benchmark case across all four gas limits.</p>
<p>This additional memory headroom is particularly valuable for Ethereum's scaling roadmap, as guest programs must accommodate increasingly demanding workloads within the memory constraints of their proving environments.</p>
<h3>Minimal dependencies</h3>
<p>The guest's core implementation consists of six Rust crates covering primitives, serialization, cryptography, the trie, the EVM and stateless block validation.</p>
<p>The core libraries use <code>no_std</code> with <code>alloc</code>. The ZisK-specific binary lives in its own workspace, isolating the zkVM runtime and its dependency tree from the rest of the implementation.</p>
<p>The documented ZisK guest dependency allowlist contains three direct external crates. Native cryptographic libraries and other Ethereum implementations are isolated within the testing and differential validation infrastructure.</p>
<p>This architecture establishes clear boundaries between the core implementation, the proving environment and the testing infrastructure. It allows ethrex's production execution client and its guest program to evolve independently, each with its own dependencies, optimization strategies and release cycles.</p>
<h2>Approximately 30,000 lines of code</h2>
<p>The result is a standalone implementation of Ethereum's stateless execution validation in approximately 30,000 lines of core Rust code.</p>

{{ ethrex_guest(part="codebase") }}

<p>The development snapshot measured for this article contains 29,805 lines of core logic and 38,106 lines of testing, benchmarking and supporting code. The latter includes host-only cryptography, test harnesses and profiling code. See the <a href="https://github.com/lambdaclass/ethrex/blob/main/crates/guest-program-v2/README.md#layout">public workspace layout</a> for the merged implementation.</p>
<p>A compact implementation makes the code easier to understand, review and audit. Combined with minimal dependencies and clearly defined module boundaries, it also reduces the implementation surface that must be considered during formal verification. These properties are particularly important for software that could eventually become part of Ethereum's critical verification infrastructure.</p>
<h2>Correctness and interoperability</h2>
<p>Maintaining independent implementations introduces responsibilities of its own. Both implementations must faithfully follow the same Ethereum execution rules and remain up to date as the protocol evolves.</p>
<p>Our guest implements the stateless validation interface defined by Ethereum's execution specifications and follows the interfaces developed through the <a href="https://github.com/eth-act/zkevm-standards">eth-act zkEVM standards</a>. It supports the Amsterdam execution rules and a BPO2 input extension, allowing us to evaluate upcoming protocol changes and real mainnet workloads.</p>
<p>The implementation has been tested against the execution specifications' stateless conformance fixtures, state tests and blockchain tests. Our testing infrastructure also performs differential testing against LEVM, revm and geth, and checks guest execution under ZisK's emulator.</p>
<p>In our documented main-branch implementation, all <strong>33,864 stateless conformance inputs</strong> from <code>tests-zkevm@v21.0.7</code> produce the expected public output. The benchmark candidate described below (<code>c006b4c</code>) has undergone the full validation gates, specification differentials, reviews and a security pass. The GPU measurements above used a build with byte-identical executable code (<code>.text</code>) to the benchmark ELF. Every proof generated for the two block samples was verified against the expected public output.</p>
<p>We have also implemented reproducible guest builds, allowing independent parties to rebuild the same executable from a given source revision using the pinned toolchain.</p>
<p>We are initially targeting ZisK. Supporting SP1 and OpenVM is part of our plans, and the separation between the core execution logic, cryptographic implementations and platform-specific code provides the foundation for those integrations.</p>
<h2>The results</h2><p>The <a href="https://blog.ethereum.org/en/2025/07/10/realtime-proving">Ethereum Foundation's working definition of real-time proving</a> targets a latency of 10 seconds or less for at least 99% of mainnet blocks. In our initial mainnet sample, 81 of 99 blocks were proved in under 10 seconds. This demonstrates progress towards that latency target on a single GPU, with further work needed on the heaviest blocks.</p><p>In a separate sample of 100 Sepolia blocks, the median proving time was 6.16 seconds and all proofs were generated in under 10 seconds and verified. This window is dominated by a gas-burning loop for which our interpreter has a dedicated fast path, so these timings are specific to that workload.</p><p>Our guest achieves the lowest aggregate ZisK TOTAL cost among all six evaluated implementations at each of the four gas limits from 60M to 200M and in every benchmark category (EIP-7928, instructions, precompiles and scenarios). On the common set of 4,769 workloads, our previous ethrex guest requires <strong>2.52×</strong> our aggregate cost, while Nethermind, the next-lowest-cost guest, requires <strong>1.32×</strong>.</p>

{{ ethrex_guest(part="cost") }}

<p>All six guests ran the same unmodified inputs from <code>tests-zkevm-benchmark@v21.0.7</code>, on the same ZisK v1.4.0-alpha emulator (<code>64a1f16</code>). Every output was checked against the fixture's expected 43-byte output. Our benchmark candidate (<code>c006b4c</code>, ELF <code>e489fcb8</code>) successfully validated all 4,891 cases. The comparison uses the 4,769 cases validated by all six guests: Nethermind (<code>fa90074a</code>), reth (<code>b7c14668</code>), previous ethrex (<code>11c42e2d</code>), zesu (<code>3bf2f368</code>), Nimbus (<code>fc83ce5d</code>) and our new guest. Ratios divide the sum of each guest's cost by the sum of our cost on those identical cases.</p><p>Performance varies by workload; Nethermind has a lower aggregate cost in the instruction/storage benchmark group at each gas limit. Guests without comparable inputs or compatible builds are outside the scope of this comparison.</p><h2>What's next?</h2>
<p>We believe that Ethereum's zkEVM roadmap will increasingly benefit from treating guest programs as first-class software projects, with dedicated architectures, performance objectives and development cycles.</p>
<p>Our next steps include reducing proving latency, especially for the most demanding blocks, expanding our evaluation across real-world and adversarial workloads, extending support to other zkVMs and keeping the implementation aligned with Ethereum's evolving specifications.</p>
<p><strong>Formal verification is another major direction for this project.</strong> As Ethereum moves towards proof-based execution validation, we need strong guarantees that the programs being proven faithfully implement Ethereum's execution rules.</p>
<p>By keeping our guest compact, isolated and minimally dependent on external libraries, we aim to make formal verification more tractable. Clear component boundaries provide a foundation for verifying individual components, establishing that optimizations preserve Ethereum's semantics, and ultimately relating the implementation and its compiled executable to the protocol specification.</p>
<p>At LambdaClass, we want to contribute across these layers. We want Ethereum to scale without compromising its decentralization or security. Efficient execution proofs, simple implementations and formally verified software are fundamental to achieving that goal.</p>
<p>Our new guest program is another step in that direction.</p>

{{ ethrex_guest(part="scripts") }}
