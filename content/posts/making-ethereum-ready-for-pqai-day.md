+++
title = "Making Ethereum ready for PQAI Day"
date = 2026-11-18
path = "making-ethereum-ready-for-pqai-day"
slug = "making-ethereum-ready-for-pqai-day"
description = "In Mission 2028 , we argued that Ethereum needs to accelerate its transition to stronger cryptography. In our second post , we examined what could break across accounts, applications, consensus..."

[taxonomies]
tag = ["Ethereum", "ethlambda", "ethrex"]

[extra]
# Inline charts and scripts inflate Zola's word count; these are the prose figures.
reading_time = 13
word_count = 2582
authors = ["LambdaClass"]
feature_image = "/images/2026/making-ethereum-ready-for-pqai-day/Memberger-_Kaspar_-_Noah-s_Ark_Cycle_-_2._Entering_the_Ark.jpeg"
math = false
+++

<nav aria-label="Post-quantum Ethereum series"
style="margin:1.5em 0;padding-left:1em;border-left:2px solid currentColor;font-size:0.9em;line-height:1.6;">
<p style="margin:0 0 0.5em;">
<strong>Our post-quantum Ethereum series</strong>
</p>
<ol style="margin:0;padding-left:1.4em;">
<li>
<a href="../mission-2028-ethereums-cryptography-cant-wait-for-q-day/">Mission 2028: Ethereum's cryptography can't wait for Q-Day</a>
</li>
<li>
<a href="../what-a-cryptographic-break-would-mean-for-ethereum/">What a cryptographic break would mean for Ethereum</a>
</li>
<li>
<strong><a href="../making-ethereum-ready-for-pqai-day/" aria-current="page">Making Ethereum ready for PQAI Day</a></strong>
<em>— You are here</em>
</li>
<li>
<a href="../the-last-mile-scaling-post-quantum-ethereum/">The last mile: scaling post-quantum Ethereum</a>
</li>
</ol>
</nav>
<p>In <a href="../mission-2028-ethereums-cryptography-cant-wait-for-q-day/">Mission 2028</a>, we argued that Ethereum needs to accelerate its transition to stronger cryptography. In <a href="../what-a-cryptographic-break-would-mean-for-ethereum/">our second post</a>, we examined what could break across accounts, applications, consensus and data availability. This post turns to preparation: what can begin now, what requires a protocol upgrade, and what users and operators need to do once those changes arrive.</p>
<p>Borrowing the <strong>PQAI</strong> terminology from Ethlabs’ <em>pqai27</em> proposal, we use <strong>PQAI Day</strong> as shorthand for a quantum or <a href="../what-a-cryptographic-break-would-mean-for-ethereum/">AI-assisted mathematical breakthrough</a> that undermines the cryptography Ethereum relies on. This describes a possible threat, not a demonstrated break. Preparing for it means establishing a migration path while today’s authorization mechanisms can still be trusted. <sup class="pqai-cite"><a href="https://ethlabs.org/writings/pqai27.html">[1]</a></sup></p>
<p>Three pieces explain much of the proposed path:</p>
<ul><li><strong>Frame transactions</strong> let accounts define how transactions are authorized, making room for post-quantum signatures.</li><li><strong>SETCODEFROM and EIP-8151</strong> let migrated accounts retire their old ECDSA authority, including authorization through contracts that use <code>ecrecover</code>.</li><li>A <strong>validator pre-registry</strong> records replacement key material before the mechanisms authorizing that registration become vulnerable.</li></ul>
<p>Their timing differs. Validator registration could begin before consensus switches to new signatures. The native account migration path discussed here requires protocol changes before users can complete it. These proposals remain under development, and their scope and scheduling are subject to Ethereum’s public upgrade process.</p>
<h2 id="what-does-it-mean-to-be-ready">What does it mean to be ready?</h2>
<p>Readiness has two levels.</p>
<p><strong>Protocol readiness</strong> means Ethereum has the mechanisms needed to move away from vulnerable cryptography: replacement signatures, migration rules and a data-availability fallback. Those mechanisms need to be implemented and tested before the network can rely on them.</p>
<p><strong>Participant readiness</strong> means the people and systems using Ethereum are prepared to make that transition. Validators have registered replacement material and tested their signing setups. Users have migrated their accounts, and applications have addressed the permissions and cryptographic dependencies that could otherwise leave them exposed.</p>
<p>Our goal is to reach a point where retiring vulnerable schemes requires as little remaining coordination as possible. A fork would still need an agreed activation time, but its rules, software and operational procedures should already be ready. The network may initially operate at reduced capacity.</p>
<p>For consensus, participation has a concrete threshold. Under Ethereum’s current finality rules, votes must represent at least two-thirds of the active effective stake. A transition should aim comfortably above that minimum, with evidence that operators can perform their duties under the new scheme. Counting registrations alone would not establish this. <sup class="pqai-cite"><a href="https://ethereum.org/developers/docs/consensus-mechanisms/pos/">[2]</a></sup></p>
<p>For users, there is no equivalent threshold that makes everyone safe. Ethereum can keep running while an unmigrated account remains exposed. Readiness therefore also requires understanding which accounts and applications still depend on vulnerable authorization and what options remain available to them.</p>
<h2 id="the-path-to-readiness">The path to readiness</h2>
<p>Preparation, migration and retirement of the old schemes happen on different schedules. The milestones below show what enables each stage and which work can proceed in parallel.</p>
<figure class="pqai-timeline-figure" aria-labelledby="pqai-timeline-title">
<style>#pqai-readiness-timeline {
  --pq-panel: #111c2e;
  --pq-ink: #edf3fc;
  --pq-soft: #b7c7de;
  --pq-line: #334660;
  --pq-prep: #94baff;
  --pq-migrate: #f4bd76;
  --pq-live: #7de0bb;
  --pq-label-width: 192px;
  position: relative;
  isolation: isolate;
  box-sizing: border-box;
  width: 100%;
  max-width: 100%;
  margin: 0;
  padding: 25px 26px 22px;
  border-radius: 16px;
  background: var(--pq-panel) !important;
  color: var(--pq-ink) !important;
  color-scheme: dark;
  font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  font-size: 14px;
  line-height: 1.5;
  text-align: left;
}
#pqai-readiness-timeline *, #pqai-readiness-timeline *::before, #pqai-readiness-timeline *::after { box-sizing: border-box; }
#pqai-readiness-timeline .pq-title { margin: 0 0 5px; padding: 0; color: var(--pq-ink) !important; font: 600 20px/1.3 ui-sans-serif, system-ui, sans-serif; letter-spacing: -.025em; }
#pqai-readiness-timeline .pq-subtitle { margin: 0; color: var(--pq-soft) !important; font-size: 12px; }
#pqai-readiness-timeline .pq-legend { display: flex; flex-wrap: wrap; gap: 8px 18px; margin: 18px 0 22px; color: var(--pq-ink) !important; font-size: 12px; }
#pqai-readiness-timeline .pq-legend-item { display: inline-flex; align-items: center; gap: 7px; color: var(--pq-ink) !important; }
#pqai-readiness-timeline .pq-swatch { display: inline-block; width: 19px; height: 7px; border-radius: 4px; background: var(--pq-prep); }
#pqai-readiness-timeline .pq-swatch-migrate { background: var(--pq-migrate); }
#pqai-readiness-timeline .pq-swatch-live { background: var(--pq-live); }
#pqai-readiness-timeline .pq-axis { position: relative; height: 100px; margin-left: var(--pq-label-width); }
#pqai-readiness-timeline .pq-milestone { position: absolute; top: 0; width: 31%; transform: translateX(-50%); text-align: center; }
#pqai-readiness-timeline .pq-key { display: inline-flex; align-items: center; justify-content: center; height: 23px; min-width: 29px; border-radius: 7px; background: #243651; color: var(--pq-ink) !important; font: 600 11px/1 ui-sans-serif, system-ui, sans-serif; letter-spacing: .025em; }
#pqai-readiness-timeline .pq-milestone-label { display: block; min-height: 43px; margin-top: 7px; color: var(--pq-ink) !important; font-size: 12px; line-height: 1.35; font-weight: 500; }
#pqai-readiness-timeline .pq-milestone::after { content: ''; display: block; width: 7px; height: 7px; margin: 4px auto 0; background: var(--pq-ink); transform: rotate(45deg); }
#pqai-readiness-timeline .pq-group { margin: 0; padding: 13px 0 12px; border-top: 1px solid var(--pq-line); }
#pqai-readiness-timeline .pq-group-title { margin: 0 0 9px; color: var(--pq-ink) !important; font-size: 13px; font-weight: 650; letter-spacing: .025em; }
#pqai-readiness-timeline .pq-row { display: grid; grid-template-columns: var(--pq-label-width) minmax(0, 1fr); align-items: center; min-height: 38px; }
#pqai-readiness-timeline .pq-label { padding-right: 15px; color: var(--pq-soft) !important; font-size: 12px; line-height: 1.4; }
#pqai-readiness-timeline .pq-track { position: relative; min-width: 0; height: 38px; background-image: linear-gradient(to right, transparent calc(20% - .5px), var(--pq-line) calc(20% - .5px), var(--pq-line) calc(20% + .5px), transparent calc(20% + .5px)), linear-gradient(to right, transparent calc(50% - .5px), var(--pq-line) calc(50% - .5px), var(--pq-line) calc(50% + .5px), transparent calc(50% + .5px)), linear-gradient(to right, transparent calc(80% - .5px), var(--pq-line) calc(80% - .5px), var(--pq-line) calc(80% + .5px), transparent calc(80% + .5px)); }
#pqai-readiness-timeline .pq-bar { position: absolute; top: 12px; left: var(--pq-start); width: var(--pq-width); height: 14px; border-radius: 5px; background: var(--pq-prep); }
#pqai-readiness-timeline .pq-bar-migrate { background: var(--pq-migrate); }
#pqai-readiness-timeline .pq-bar-live { background: var(--pq-live); }
#pqai-readiness-timeline .pq-bar-continues { border-radius: 5px 0 0 5px; clip-path: polygon(0 0, calc(100% - 9px) 0, 100% 50%, calc(100% - 9px) 100%, 0 100%); }
#pqai-readiness-timeline .pq-window { border-radius: 5px 0 0 5px; }
#pqai-readiness-timeline .pq-conditional { display: flex; align-items: center; min-height: 42px; color: var(--pq-soft) !important; font-size: 12px; line-height: 1.45; }
#pqai-readiness-timeline .pq-conditional::before { content: ''; flex: 0 0 7px; height: 7px; margin: 0 9px 0 2px; border: 1px solid var(--pq-soft); transform: rotate(45deg); }
#pqai-readiness-timeline .pq-note { margin-top: 11px; color: var(--pq-soft) !important; font-size: 11px; line-height: 1.5; }
#pqai-readiness-timeline .pq-footnotes { display: grid; grid-template-columns: 1fr 1fr; gap: 10px 20px; margin-top: 17px; padding-top: 15px; border-top: 1px solid var(--pq-line); }
#pqai-readiness-timeline .pq-footnote { color: var(--pq-soft) !important; font-size: 12px; line-height: 1.45; }
#pqai-readiness-timeline .pq-footnote strong { display: block; margin-bottom: 3px; color: var(--pq-ink) !important; font-size: 12px; font-weight: 600; }
@media (max-width: 640px) {
  #pqai-readiness-timeline { --pq-label-width: 0px; padding: 20px 17px 18px; border-radius: 13px; }
  #pqai-readiness-timeline .pq-title { font-size: 19px; }
  #pqai-readiness-timeline .pq-row { display: block; min-height: 0; margin-top: 7px; }
  #pqai-readiness-timeline .pq-label { padding: 0; font-size: 12px; }
  #pqai-readiness-timeline .pq-track { height: 30px; }
  #pqai-readiness-timeline .pq-bar { top: 9px; height: 12px; }
  #pqai-readiness-timeline .pq-axis { height: 93px; }
  #pqai-readiness-timeline .pq-milestone-label { font-size: 11px; }
  #pqai-readiness-timeline .pq-group { padding: 13px 0 9px; }
  #pqai-readiness-timeline .pq-group-title { margin-bottom: 10px; }
  #pqai-readiness-timeline .pq-footnotes { grid-template-columns: 1fr; gap: 11px; }
}
.pqai-timeline-figure { display: block; width: 100%; max-width: 100%; margin: 32px 0; }
.pqai-timeline-figure > figcaption { display: block; max-width: 100%; margin: 15px 0 0; padding: 0; color: inherit; font-size: 13px; line-height: 1.6; text-align: left; }
</style>
<div id="pqai-readiness-timeline">
<h3 class="pq-title" id="pqai-timeline-title">The path to PQAI readiness</h3>
<div class="pq-subtitle">An illustrative sequence, with no dates or durations implied</div>
<div class="pq-legend" aria-label="Legend"><span class="pq-legend-item"><span class="pq-swatch" aria-hidden="true"></span>Preparation</span><span class="pq-legend-item"><span class="pq-swatch pq-swatch-migrate" aria-hidden="true"></span>Registration / migration</span><span class="pq-legend-item"><span class="pq-swatch pq-swatch-live" aria-hidden="true"></span>PQ operation</span></div>
<div class="pq-axis" aria-label="Milestones: registry opens; execution tools activate; consensus switches.">
<div class="pq-milestone" style="left:20%"><span class="pq-key">M1</span><span class="pq-milestone-label">Registry<br>opens</span></div>
<div class="pq-milestone" style="left:50%"><span class="pq-key">M2</span><span class="pq-milestone-label">Execution tools<br>activate</span></div>
<div class="pq-milestone" style="left:80%"><span class="pq-key">M3</span><span class="pq-milestone-label">Consensus<br>switch</span></div>
</div>
<div class="pq-group" role="group" aria-labelledby="pq-group-0"><div class="pq-group-title" id="pq-group-0">Consensus</div>
<div class="pq-row"><div class="pq-label">Prepare PQ consensus</div>
<div class="pq-track" role="img" aria-label="Implement and test leanXMSS, aggregation, clients and transition rules before the consensus switch."><div class="pq-bar" style="--pq-start:0%;--pq-width:80%"></div></div>
</div>
<div class="pq-row"><div class="pq-label">Register validators</div>
<div class="pq-track" role="img" aria-label="Register after the registry opens and before the consensus cutoff in this scenario."><div class="pq-bar pq-bar-migrate pq-window" style="--pq-start:20%;--pq-width:60%"></div></div>
</div>
<div class="pq-row"><div class="pq-label">Use PQ consensus signatures</div>
<div class="pq-track" role="img" aria-label="Use the new consensus signing rules from the switch onward."><div class="pq-bar pq-bar-live pq-bar-continues" style="--pq-start:80%;--pq-width:20%"></div></div>
</div>
</div>
<div class="pq-group" role="group" aria-labelledby="pq-group-1"><div class="pq-group-title" id="pq-group-1">Execution</div>
<div class="pq-row"><div class="pq-label">Prepare native migration tools</div>
<div class="pq-track" role="img" aria-label="Implement and test frames, native PQ signatures, SETCODEFROM and EIP-8151 before activation."><div class="pq-bar" style="--pq-start:0%;--pq-width:50%"></div></div>
</div>
<div class="pq-row"><div class="pq-label">Adapt wallets and applications</div>
<div class="pq-track" role="img" aria-label="Prepare before the execution fork and continue supporting adoption after it."><div class="pq-bar pq-bar-continues" style="--pq-start:0%;--pq-width:100%"></div></div>
</div>
<div class="pq-row"><div class="pq-label">Migrate accounts; retire ECDSA</div>
<div class="pq-track" role="img" aria-label="The native migration route opens at the execution fork. Each account retires its own old authority."><div class="pq-bar pq-bar-migrate pq-bar-continues" style="--pq-start:50%;--pq-width:50%"></div></div>
</div>
<div class="pq-row"><div class="pq-label">Use migrated PQ accounts</div>
<div class="pq-track" role="img" aria-label="Use new authorization after each account migrates. The first accounts need not wait for all users or the consensus switch."><div class="pq-bar pq-bar-live pq-bar-continues" style="--pq-start:50%;--pq-width:50%"></div></div>
</div>
</div>
<div class="pq-group" role="group" aria-labelledby="pq-group-2"><div class="pq-group-title" id="pq-group-2">Data availability</div>
<div class="pq-row"><div class="pq-label">Prepare and test L2 fallback</div>
<div class="pq-track" role="img" aria-label="Rollup teams prepare and rehearse a calldata fallback while protocol work continues."><div class="pq-bar pq-bar-continues" style="--pq-start:0%;--pq-width:100%"></div></div>
</div>
<div class="pq-row"><div class="pq-label">Activate calldata fallback</div>
<div class="pq-conditional">Only if needed, once the fallback is ready</div>
</div>
</div>
<div class="pq-group" role="group" aria-labelledby="pq-group-3"><div class="pq-group-title" id="pq-group-3">Scaling work in parallel</div>
<div class="pq-row"><div class="pq-label">EIP-8288 and leanDA</div>
<div class="pq-track" role="img" aria-label="Aggregation and post-quantum data availability develop in parallel; their activation is not scheduled in this diagram."><div class="pq-bar pq-bar-continues" style="--pq-start:0%;--pq-width:100%"></div></div>
</div>
</div>
<div class="pq-note">Arrowheads indicate work or operation continuing beyond the milestones shown.</div>
<div class="pq-footnotes"><div class="pq-footnote"><strong>Validator registration</strong>M1 → M3 in this scenario.</div><div class="pq-footnote"><strong>Account migration</strong>Opens at M2; no global cutoff assumed.</div></div>
</div>
<figcaption><strong>An illustrative path to readiness.</strong> The milestones show dependencies and overlapping work, not dates or estimated durations. This scenario enables native account migration before the consensus switch. Individual accounts retire their old authority as they migrate; a network-wide cutoff for legacy authorization remains a separate decision.</figcaption>
</figure>
<h3 id="consensus-register-first-switch-later">Consensus: register first, switch later</h3>
<p><strong>Preparation.</strong> The consensus paths under discussion are built around <a href="../what-a-cryptographic-break-would-mean-for-ethereum/">hash-based signatures</a> such as <strong>leanXMSS</strong>. Ethereum also needs a practical way to handle signatures from many validators. <a href="../ethlambda-at-the-cambridge-workshops-post-quantum-signatures-fast-finality-and-formal-verification/">Aggregation</a> lets the network verify a proof covering many signatures, and <strong>leanVM</strong> is being developed to support that work. We will explore it in more detail in a future post. <sup class="pqai-cite"><a href="https://github.com/leanEthereum/leanVM">[3]</a></sup></p>
<p>Alongside this, validators need to establish which material should replace their current keys. That is the purpose of a pre-registry.</p>
<p>The post-quantum material registration proposal, <strong>EIP-8483</strong>, allows a contract to accept requests before the fork that processes them into consensus state. Deploying the contract and accepting requests can happen earlier; making consensus recognize them still requires a protocol upgrade. <sup class="pqai-cite"><a href="https://github.com/ethereum/EIPs/pull/12609">[4]</a></sup></p>
<p>This creates an opportunity to begin preparation before the new signing system is ready. The ecosystem first needs agreement on what operators should register and how they should generate and preserve it. Early preparation needs to remain usable at the eventual transition.</p>
<p><strong>Migration.</strong> Registration requires an organized rollout. Solo validators, staking providers, custodians and staking protocols have different arrangements. The party operating a validator may not control its withdrawal address, so instructions and tooling must account for that coordination.</p>
<p>Progress should be public and measurable: the share of active stake with registered material, the share whose operators have tested the new signing setup, and the remaining operational blockers.</p>
<p>Registering replacement consensus material does not migrate the account controlling a validator’s withdrawals. That account needs its own preparation on the execution side.</p>
<p><strong>Switch.</strong> At the consensus transition, validators would begin signing under the new rules and the old signatures would cease to authorize their duties. The transition also needs a clear cutoff for registration or replacement requests authorized through vulnerable mechanisms.</p>
<p>As we explained in our <a href="../what-a-cryptographic-break-would-mean-for-ethereum/">second post</a>, pre-registration allows the network to establish replacement authority before an attacker can impersonate the party entitled to choose it.</p>
<h3 id="execution-make-migration-possible-then-make-it-usable">Execution: make migration possible, then make it usable</h3>
<p><strong>Preparation.</strong> Execution needs a way to accept new signatures and a way for accounts to stop accepting their old keys.</p>
<p><strong>Frame transactions, EIP-8141</strong>, address the first part by letting account code define transaction validation and payment. This gives wallets a native transaction format that can support post-quantum authorization. Frames provide the structure; a scheme such as <strong>leanSPHINCS</strong> supplies the signature. There is much more to say about frames, and we will cover them in a separate post. <sup class="pqai-cite"><a href="https://eips.ethereum.org/EIPS/eip-8141">[5]</a></sup></p>
<p>At LambdaClass, where we have been <a href="../how-lambdaclass-is-working-in-the-ethereum-roadmap/">implementing frames in ethrex</a>, our draft proposal for <strong>leanSPHINCS dependency frames</strong> would add native verification of these signatures on top of frames. Its immediate goal is to make PQ accounts usable without waiting for the full signature aggregation system. We return to that longer-term connection below. <sup class="pqai-cite"><a href="https://github.com/ethereum/EIPs/pull/12672">[6]</a></sup></p>
<p>Existing accounts also need to remove their old authority. <strong>SETCODEFROM, EIP-8298</strong>, would let an account adopt regular wallet code at its existing address. Once migrated, the old ECDSA key could no longer originate ordinary transactions or replace the wallet through EIP-7702 delegation. The installed wallet code would determine control. <sup class="pqai-cite"><a href="https://eips.ethereum.org/EIPS/eip-8298">[7]</a></sup></p>
<p><strong>EIP-8151</strong> addresses a related gap: <a href="../what-a-cryptographic-break-would-mean-for-ethereum/">applications could otherwise continue accepting the old key</a> through <code>ecrecover</code>, Ethereum’s built-in ECDSA recovery function. The proposal makes recovery fail for accounts with regular deployed code. Applications that implement their own ECDSA verification need separate attention. <sup class="pqai-cite"><a href="https://eips.ethereum.org/EIPS/eip-8151">[8]</a></sup></p>
<p>There is also compatibility work <strong>before anyone migrates</strong>. EIP-8151 makes <code>ecrecover</code> read account state and charge additional gas. A contract that forwards exactly 3,000 gas could fail even when checking an ordinary, unmigrated account. Raising the transaction’s overall gas limit would not fix a hardcoded internal limit. <sup class="pqai-cite"><a href="https://eips.ethereum.org/EIPS/eip-8151">[8]</a></sup></p>
<p>Application teams need time to inspect their use of the precompile, replay transactions under the proposed rules and report affected contracts. The recent EIP-8037/8038 testing shows why: changes to gas accounting exposed assumptions in deployed applications and delayed the Hoodi upgrade while their impact was investigated. This work belongs in preparation, before activation is scheduled. <sup class="pqai-cite"><a href="https://blog.ethereum.org/en/2026/11/06/glamsterdam-8037-8038">[9]</a></sup></p>
<p><strong>Migration.</strong> Once the native tools are available, wallets need to turn them into a process users can complete and understand.</p>
<p>That process will differ across ordinary externally owned accounts, accounts using EIP-7702 delegation, and smart accounts using ERC-4337. Some smart accounts can already support custom signature verification. The proposed upgrades provide a native route and, for existing EOAs, a way to retire the original authority while retaining the address.</p>
<p>Contract accounts need review too. They have no private key of their own, but their <a href="../what-a-cryptographic-break-would-mean-for-ethereum/">owners, administrators and recovery mechanisms</a> may depend on vulnerable signatures. Being a contract does not make those dependencies safe. <sup class="pqai-cite"><a href="https://ethereum.org/developers/docs/accounts/">[10]</a></sup></p>
<p>Migration guides should explain how to establish new authorization, retire old permissions and keep using applications afterward. Wallet providers and application teams will have to coordinate that experience.</p>
<p><strong>Switch.</strong> Execution does not necessarily have the same single transition point as consensus. Once the required changes are active, individual accounts can migrate and retire their ECDSA authority independently.</p>
<p>A network-wide cutoff for remaining legacy authorization is a separate decision. It would require a plan for accounts and applications that have not migrated. <a href="https://x.com/VitalikButerin">Vitalik Buterin</a>’s <a href="https://ethresear.ch/t/how-to-hard-fork-to-save-most-users-funds-in-a-quantum-emergency/18901">2024 recovery-fork proposal</a>, which we discussed in our <a href="../what-a-cryptographic-break-would-mean-for-ethereum/">second post</a>, sketches one such plan for a quantum emergency: disabling traditional account transactions and letting users recover control by proving knowledge of secrets that a key-recovery attack would not reveal. The fork enabling migration does not, by itself, settle that question. <sup class="pqai-cite"><a href="https://ethresear.ch/t/how-to-hard-fork-to-save-most-users-funds-in-a-quantum-emergency/18901">[11]</a></sup></p>
<h3 id="data-availability-prepare-a-fallback">Data availability: prepare a fallback</h3>
<p>Blobs need their own transition because <a href="../what-a-cryptographic-break-would-mean-for-ethereum/">their current KZG commitments depend on cryptography vulnerable to quantum attacks</a>. Work on post-quantum data availability, including <strong>leanDA</strong>, aims to replace that dependency. <sup class="pqai-cite"><a href="https://ethereum-magicians.org/t/eip-8479-post-quantum-peerdas-and-variable-size-blobs/30167">[12]</a></sup></p>
<p>An earlier readiness plan could include disabling the affected blob path and having rollups publish data through calldata in post-quantum-authorized transactions. That fallback is also discussed in the Ethlabs proposal. <sup class="pqai-cite"><a href="https://ethlabs.org/writings/pqai27.html">[1]</a></sup></p>
<p>It would come with higher costs and lower available throughput. Rollup teams would need to test their publishing systems, estimate the capacity they could sustain and coordinate the transition with Ethereum’s upgrade. Their <a href="../what-a-cryptographic-break-would-mean-for-ethereum/">proof systems, bridges and administrative keys</a> would still need their own migration.</p>
<p>The ecosystem can work directly with rollup teams on this fallback. That preparation should happen before anyone has to rely on it.</p>
<h3 id="what-can-begin-now">What can begin now?</h3>
<p>The protocol changes are only part of the work. Each group has preparation it can begin while the designs and implementations develop:</p>
<style>
.pqai-readiness-table{max-width:100%;margin:28px 0 32px;overflow-x:auto}
.pqai-readiness-table table{display:table!important;width:100%!important;min-width:520px;max-width:none!important;white-space:normal!important;background:none!important;border-collapse:collapse;margin:0;font-size:14px;line-height:1.5;color:inherit}
.pqai-readiness-table th,.pqai-readiness-table td{padding:10px 12px;border:0;border-bottom:1px solid color-mix(in srgb,currentColor 20%,transparent);white-space:normal!important;text-align:left;vertical-align:top;background:none!important;color:inherit}
.pqai-readiness-table th:first-child{width:19%}.pqai-cite{font-size:.72em;line-height:0;white-space:nowrap}.pqai-cite a{padding:0 1px}
</style>
<div class="pqai-readiness-table"><table><thead><tr><th scope="col">Who</th><th scope="col">Preparation that can begin now</th><th scope="col">What depends on the migration tools</th></tr></thead><tbody><tr><td><strong>Users</strong></td><td>Identify the wallets, applications and custody services they rely on, and follow their migration plans.</td><td>Complete a supported migration and verify that the old authority has been retired.</td></tr><tr><td><strong>Wallet teams</strong></td><td>Develop and test PQ signing, recovery and migration flows against evolving proposals.</td><td>Offer the native migration path once the required protocol support is active.</td></tr><tr><td><strong>Application teams</strong></td><td>Review signature checks, administrative permissions, recovery mechanisms and gas assumptions.</td><td>Integrate new authorization methods and migrate affected permissions or contracts.</td></tr><tr><td><strong>Validator operators and staking providers</strong></td><td>Coordinate who generates, holds and registers replacement material; test signing setups.</td><td>Register when an agreed registry is available and activate the new signing rules at the transition.</td></tr><tr><td><strong>L2 teams</strong></td><td>Review proofs, bridge permissions and publishing infrastructure; test a calldata fallback.</td><td>Coordinate changes with Ethereum’s upgrades and migrate each remaining dependency.</td></tr></tbody></table></div>
<h3 id="let-each-migration-start-as-soon-as-possible">Let each migration start as soon as possible</h3>
<p>The different schedules are one reason to consider separate execution and consensus upgrades. If execution’s migration tools are ready first, shipping them earlier would give wallets and users more time to move while consensus work continues. Ethlabs has suggested splitting the upgrades this way; it remains a roadmap discussion. <sup class="pqai-cite"><a href="https://ethlabs.org/writings/pqai27.html">[1]</a></sup></p>
<p>The work between activation and adoption will be substantial. Ethereum needs sustained outreach, guides for different account and staking setups, test environments, support channels and public measurements of progress.</p>
<p>Those measurements should distinguish installing support from successfully using it. For validators, that means tracking both registered stake and demonstrated signing capability. For execution, it means observing migrated accounts, compatible applications and remaining dependencies on old authorization, while acknowledging what cannot be measured reliably.</p>
<p>There also need to be agreed responses to slow adoption, incompatible contracts, operators unable to migrate, or a cryptographic break arriving earlier than expected. These are part of making the transition operationally possible.</p>
<h2 id="where-we-want-to-get-to">Where we want to get to</h2>
<p>Readiness establishes the minimum needed to continue operating safely through a transition. Ethereum should also make post-quantum operation affordable and scalable.</p>
<p><strong>EIP-8288</strong> addresses that next step through signature and proof aggregation. Hash-based signatures are much larger than today’s signatures. Aggregation would let a block carry a shared proof that its required signatures and other cryptographic claims are valid, reducing the data each node must retain and verify individually. <sup class="pqai-cite"><a href="https://eips.ethereum.org/EIPS/eip-8288">[13]</a></sup></p>
<p>The broader design is still evolving. <a href="https://x.com/VitalikButerin">Vitalik Buterin</a> recently described using <strong>leanPCS</strong> as an earlier route to general proof support, before standardizing the more extensive leanSTARK interface. The published EIP still describes leanSTARK; leanPCS is a direction under discussion. <sup class="pqai-cite"><a href="https://x.com/VitalikButerin/status/2122233780371083553">[14]</a></sup></p>
<p>Our leanSPHINCS proposal is designed with this destination in mind. Initially, nodes would verify individual signatures. Later, an aggregate proof could replace those signatures without requiring users to change their keys or accounts for that reason. The aim is to let migration begin while preserving a path to EIP-8288. <sup class="pqai-cite"><a href="https://github.com/ethereum/EIPs/pull/12672">[6]</a></sup></p>
<p>Other roadmap decisions remain open. <strong>FOCIL</strong>, which strengthens censorship resistance, needs a schedule compatible with the PQ work. For <strong>decoupled consensus</strong>, the question includes whether Ethereum should reach PQ consensus by adapting today’s design or moving directly to the newer one. What can proceed together, and what would delay readiness, still requires assessment. <sup class="pqai-cite"><a href="https://ethlabs.org/writings/pqai27.html">[1]</a></sup></p>
<p>Our position remains the one we set out in the <a href="../what-a-cryptographic-break-would-mean-for-ethereum/">previous post</a>: preparation that can safely begin without a hard fork should begin as soon as its design is agreed. The protocol changes needed to let users migrate should be prioritized for the next fork, with a scope focused on getting those tools into use.</p>
<p>Deploying the tools begins the migration. Wallet support, application updates, validator coordination and public tracking need to follow. By the time Ethereum retires its vulnerable cryptography, the ecosystem should already have tested how it will continue operating.</p>
<h2 id="what-comes-next-the-last-mile">What comes next: the last mile</h2>
<p>The next post will follow the path from a user’s post-quantum signature to the proof included in an Ethereum block. We will look more closely at <strong>leanSPHINCS, leanVM, leanPCS and leanMempool</strong>, and explain how our proposal provides a starting point for that broader design.</p>
<p>We will also examine how <strong>FOCIL and decoupled consensus</strong> fit into the transition, including decisions that may affect the earliest path to readiness. The focus will be the last mile: what remains to move from having a workable migration route to a fully post-quantum Ethereum that can operate at scale.</p>
<h2 id="sources">Sources</h2>
<ol><li><a href="https://ethlabs.org/writings/pqai27.html">An Ethlabs view on post-quantum and post-AI timelines: pqai27</a> — <a href="https://x.com/casparschwa">Caspar Schwarz-Schilling</a>, November 11, 2026.</li><li><a href="https://ethereum.org/developers/docs/consensus-mechanisms/pos/#finality">Proof-of-stake: finality</a> — ethereum.org.</li><li><a href="https://github.com/leanEthereum/leanVM">leanVM</a> — development of a hash-based zkVM, including leanXMSS and leanSPHINCS aggregation.</li><li><a href="https://github.com/ethereum/EIPs/pull/12609">EIP-8483: Post-Quantum Material Registration</a> — proposal and discussion in PR #12609.</li><li><a href="https://eips.ethereum.org/EIPS/eip-8141">EIP-8141: Frame Transaction</a>.</li><li><a href="https://github.com/ethereum/EIPs/pull/12672">Dependency frames for leanSPHINCS signatures</a> — LambdaClass’s draft proposal, PR #12672.</li><li><a href="https://eips.ethereum.org/EIPS/eip-8298">EIP-8298: SETCODEFROM Code Reuse Instruction</a>.</li><li><a href="https://eips.ethereum.org/EIPS/eip-8151">EIP-8151: Account Code Restricted ecRecover</a>.</li><li><a href="https://blog.ethereum.org/en/2026/11/06/glamsterdam-8037-8038">EIP-8037/EIP-8038 Glamsterdam</a> — Ethereum Foundation, November 6, 2026, with subsequent updates.</li><li><a href="https://ethereum.org/developers/docs/accounts/">Ethereum accounts</a> — ethereum.org.</li><li><a href="https://ethresear.ch/t/how-to-hard-fork-to-save-most-users-funds-in-a-quantum-emergency/18901">How to hard-fork to save most users’ funds in a quantum emergency</a> — <a href="https://x.com/VitalikButerin">Vitalik Buterin</a>, March 2024.</li><li><a href="https://ethereum-magicians.org/t/eip-8479-post-quantum-peerdas-and-variable-size-blobs/30167">EIP-8479: Post-Quantum PeerDAS and Variable-Size Blobs</a> — proposal and discussion.</li><li><a href="https://eips.ethereum.org/EIPS/eip-8288">EIP-8288: In-mempool signature and proof aggregation</a>.</li><li><a href="https://x.com/VitalikButerin/status/2122233780371083553">leanSPHINCS, leanSTARK and leanPCS in EIP-8288</a> — <a href="https://x.com/VitalikButerin">Vitalik Buterin</a>, November 16, 2026.</li></ol>
