+++
title = "What a cryptographic break would mean for Ethereum"
date = 2026-11-17
path = "what-a-cryptographic-break-would-mean-for-ethereum"
slug = "what-a-cryptographic-break-would-mean-for-ethereum"
description = "In our previous post , we shared our takeaways from Devcon 8 and the Ethereum L1 R&D workshop, and why we believe Ethereum should aim for post-quantum readiness by the end of 2028. This post..."

[taxonomies]
tag = ["Ethereum", "ethrex", "ethlambda"]

[extra]
# Inline charts and scripts inflate Zola's word count; these are the prose figures.
reading_time = 15
word_count = 2906
authors = ["LambdaClass"]
feature_image = "/images/2026/what-a-cryptographic-break-would-mean-for-ethereum/Noah---s-Ark-series-for-Prince-Archbishop-Wolf-Dietrich-von-Raitenau_-The-Flood.jpg"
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
<strong><a href="../what-a-cryptographic-break-would-mean-for-ethereum/" aria-current="page">What a cryptographic break would mean for Ethereum</a></strong>
<em>— You are here</em>
</li>
<li>
<a href="../making-ethereum-ready-for-pqai-day/">Making Ethereum ready for PQAI Day</a>
</li>
<li>
<a href="../the-last-mile-scaling-post-quantum-ethereum/">The last mile: scaling post-quantum Ethereum</a>
</li>
</ol>
</nav>
<p>In our <a href="../mission-2028-ethereums-cryptography-cant-wait-for-q-day/">previous post</a>, we shared our takeaways from Devcon 8 and the Ethereum L1 R&amp;D workshop, and why we believe Ethereum should aim for post-quantum readiness by the end of 2028.</p>
<p>This post looks at what makes that work necessary: what could break, what that would mean for users, applications, validators, and L2s, and why migration needs to happen before the existing cryptography fails.</p>
<p>Q-Day usually means the point when a quantum computer becomes capable of breaking widely used public-key cryptography. There is also a separate concern: AI-assisted mathematics could uncover attacks that weaken those systems on conventional hardware. That possibility is not a demonstrated break. Both risks, however, make it important to understand which assumptions Ethereum depends on.</p>
<p>The next post will focus on preparation. Here, we will explain the risks and give a brief overview of the possible responses.</p>
<h2>The estimates are changing</h2>
<p>Quantum hardware is only part of the picture. Researchers are also improving the algorithms that a quantum computer would run.</p>
<p>As we noted in our <a href="../mission-2028-ethereums-cryptography-cant-wait-for-q-day/">first post</a>, <a href="https://quantumai.google/static/site-assets/downloads/cryptocurrency-whitepaper.pdf">research published in March 2026 by Google Quantum AI and collaborators</a> lowered estimates of the quantum resources needed to attack elliptic-curve cryptography. Those estimates are not fixed: each algorithmic improvement brings a practical attack closer, independently of progress in hardware.</p>
<p><a href="https://ecdsa.fail/">ECDSA.fail</a> makes some of that work visible. Humans and AI agents collaborate on reducing the resources needed for elliptic-curve point addition, an important component of Shor’s algorithm. It provides a concrete example of AI-assisted research improving the building blocks of a quantum attack. <sup><a href="https://arxiv.org/html/2609.09582v2">[1]</a></sup></p>
<style>
.benchmark-figure {
  --foreground: currentColor;
  --border: color-mix(in srgb, currentColor 18%, transparent);
  --muted: color-mix(in srgb, currentColor 6%, transparent);
  --muted-foreground: color-mix(in srgb, currentColor 62%, transparent);
  --popover: Canvas;
  --popover-foreground: CanvasText;
  --viz-series-1: var(--ghost-accent-color, #345cac);
  margin: 32px 0; font-size: 14px; line-height: 1.5;
}
.benchmark-figure h3 { margin: 0 0 10px; font-size: 18px; line-height: 1.4; font-weight: 600; }
.benchmark-figure .plot { margin-top: 12px; }
.benchmark-figure [hidden] { display: none !important; }
.benchmark-figure .chart-tip { border-radius: 5px; font-size: 13px; line-height: 1.45; box-shadow: 0 2px 10px rgba(0,0,0,.12); }
.benchmark-figure summary { font-size: 13px; min-height: 44px; padding: 10px 0; cursor: pointer; }
.benchmark-figure .sr-only { position: absolute !important; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0,0,0,0); white-space: nowrap; border: 0; }
.benchmark-figure .table-responsive { overflow-x: auto; }
.benchmark-figure table { display: table !important; width: 100% !important; max-width: none !important; white-space: normal !important; background: none !important; border-collapse: collapse; margin: 0; font-size: 13px; }
.benchmark-figure th, .benchmark-figure td { padding: 6px 8px; border: 0; border-bottom: 1px solid var(--border); white-space: nowrap; text-align: left; }
.benchmark-figure .text-end { text-align: right; }
.benchmark-figure .tabular-nums { font-variant-numeric: tabular-nums; }
</style>
<figure class="interactive-figure benchmark-figure" aria-label="ECDSA.fail benchmark milestones">
<div id="ecdsa-benchmark-milestones">
<style>
    #ecdsa-benchmark-milestones { position:relative; width:100%; color:var(--foreground); }
    #ecdsa-benchmark-milestones .plot { width:100%; position:relative; touch-action:pan-y; }
    #ecdsa-benchmark-milestones .plot svg { display:block; max-width:100%; overflow:visible; }
    #ecdsa-benchmark-milestones svg text { fill:var(--foreground); font-size:12px; }
    #ecdsa-benchmark-milestones .chart-tip { position:absolute; z-index:2; pointer-events:none; background:var(--popover); color:var(--popover-foreground); padding:10px 12px; border:1px solid var(--border); max-width:230px; }
    #ecdsa-benchmark-milestones .tip-row { display:flex; justify-content:space-between; gap:16px; }
    #ecdsa-benchmark-milestones .tip-heading { font-weight:500; margin-bottom:6px; }
    #ecdsa-benchmark-milestones .table-responsive { max-width:100%; }
    #ecdsa-benchmark-milestones summary { margin-top:12px; }
    #ecdsa-benchmark-milestones details table { width:100%; }
  </style>
<h3>ECDSA.fail: selected benchmark milestones</h3>
<div class="plot"></div>
<div class="tooltip chart-tip text-small" role="tooltip" hidden></div>
<noscript><p>The published values are available in the table below.</p></noscript>
<details>
<summary class="cursor-interaction">View the published values</summary>
<div class="table-responsive">
<table class="table table-sm">
<thead><tr><th scope="col">Date, 2026</th><th scope="col" class="text-end">Logical qubits</th><th scope="col" class="text-end">Toffoli gates</th><th scope="col" class="text-end">Q × T (billions)</th></tr></thead>
<tbody><tr><td>May 30, 07:41 UTC</td><td class="text-end tabular-nums">2,715</td><td class="text-end tabular-nums">3,960,753</td><td class="text-end tabular-nums">10.753</td></tr><tr><td>May 31, 20:03 UTC</td><td class="text-end tabular-nums">2,310</td><td class="text-end tabular-nums">3,656,039</td><td class="text-end tabular-nums">8.445</td></tr><tr><td>Jun 2, 02:17 UTC</td><td class="text-end tabular-nums">2,025</td><td class="text-end tabular-nums">2,560,503</td><td class="text-end tabular-nums">5.185</td></tr><tr><td>Jun 2, 06:03 UTC</td><td class="text-end tabular-nums">1,698</td><td class="text-end tabular-nums">2,447,846</td><td class="text-end tabular-nums">4.156</td></tr><tr><td>Jun 2, 10:52 UTC</td><td class="text-end tabular-nums">1,572</td><td class="text-end tabular-nums">1,770,897</td><td class="text-end tabular-nums">2.784</td></tr><tr><td>Jun 5, 05:32 UTC</td><td class="text-end tabular-nums">1,394</td><td class="text-end tabular-nums">1,629,451</td><td class="text-end tabular-nums">2.271</td></tr><tr><td>Jun 8, 08:59 UTC</td><td class="text-end tabular-nums">1,300</td><td class="text-end tabular-nums">1,404,058</td><td class="text-end tabular-nums">1.825</td></tr><tr><td>Jun 19, 14:31 UTC</td><td class="text-end tabular-nums">1,164</td><td class="text-end tabular-nums">1,413,462</td><td class="text-end tabular-nums">1.645</td></tr><tr><td>Jun 20, 10:18 UTC</td><td class="text-end tabular-nums">1,159</td><td class="text-end tabular-nums">1,388,180</td><td class="text-end tabular-nums">1.609</td></tr><tr><td>Jun 26, 17:06 UTC</td><td class="text-end tabular-nums">1,152</td><td class="text-end tabular-nums">1,364,230</td><td class="text-end tabular-nums">1.572</td></tr><tr><td>Jul 26, 09:19 UTC</td><td class="text-end tabular-nums">1,151</td><td class="text-end tabular-nums">1,299,453</td><td class="text-end tabular-nums">1.496</td></tr></tbody>
</table>
</div>
</details>
<!-- D3 7.9.0 license
Copyright 2010-2023 Mike Bostock
Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.
THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.
-->
<script src="https://cdnjs.cloudflare.com/ajax/libs/d3/7.9.0/d3.min.js"></script>
<script>
  (function () {
    const root = document.getElementById('ecdsa-benchmark-milestones');
    const raw = [
      ['2026-05-30T07:41:45.340Z',2715,3960753,10753444395,'30c8ded'],
      ['2026-05-31T20:03:22.258Z',2310,3656039,8445450090,'f94f726'],
      ['2026-06-02T02:17:09.830Z',2025,2560503,5185018575,'0620443'],
      ['2026-06-02T06:03:01.557Z',1698,2447846,4156442508,'0c1d4d9'],
      ['2026-06-02T10:52:48.551Z',1572,1770897,2783850084,'744b274'],
      ['2026-06-05T05:32:07.044Z',1394,1629451,2271454694,'ca1cd1f'],
      ['2026-06-08T08:59:52.128Z',1300,1404058,1825275400,'4b7d727'],
      ['2026-06-19T14:31:28.979Z',1164,1413462,1645269768,'44d7d51'],
      ['2026-06-20T10:18:35.872Z',1159,1388180,1608900620,'6c1a65d'],
      ['2026-06-26T17:06:51.959Z',1152,1364230,1571592960,'71f5115'],
      ['2026-07-26T09:19:38.895Z',1151,1299453,1495670403,'8e9c9a2']
    ];
    const D = raw.map(function (r) { return {date:new Date(r[0]), q:r[1], t:r[2], score:r[3]/1e9, id:r[4]}; });
    const fmtDay = d3.utcFormat('%b %-d');
    const fmtFull = d3.utcFormat('%b %-d, %H:%M UTC');
    const fmtInt = d3.format(',');
    const plot = root.querySelector('.plot');
    const tip = root.querySelector('.chart-tip');
    const tbody = root.querySelector('tbody');
    tbody.replaceChildren();
    D.forEach(function (d) {
      const tr = document.createElement('tr');
      [fmtFull(d.date),fmtInt(d.q),fmtInt(d.t),d.score.toFixed(3)].forEach(function (v,i) {
        const cell = document.createElement('td'); cell.textContent=v;
        if(i) cell.className='text-end tabular-nums'; tr.appendChild(cell);
      }); tbody.appendChild(tr);
    });
    let oldWidth=0, hideCurrent=function(){};
    document.addEventListener('pointerdown',function(event){if(!root.contains(event.target))hideCurrent();});
    const nearest = d3.bisector(function(d){return d.date;}).center;
    function draw() {
      const W=Math.floor(plot.getBoundingClientRect().width); if(W<180||W===oldWidth)return; oldWidth=W;
      const H=W<460?280:310, m={l:66,r:18,t:34,b:52}, r=4;
      const dateRange=d3.extent(D,function(d){return +d.date;}), datePad=(dateRange[1]-dateRange[0])*0.025;
      const scoreRange=d3.extent(D,function(d){return d.score;}), scorePad=(scoreRange[1]-scoreRange[0])*0.12;
      const x=d3.scaleUtc().domain([new Date(dateRange[0]-datePad),new Date(dateRange[1]+datePad)]).range([m.l+r,W-m.r-r]);
      const y=d3.scaleLinear().domain([Math.min(0,scoreRange[0]-scorePad),scoreRange[1]+scorePad]).range([H-m.b-r,m.t+r]);
      plot.replaceChildren(); tip.hidden=true;
      const svg=d3.select(plot).append('svg').attr('viewBox','0 0 '+W+' '+H).attr('width',W).attr('height',H).attr('role','img').attr('aria-label','Eleven selected ECDSA.fail product-score milestones from May 30 to July 26, 2026. The point-addition benchmark score falls from 10.753 billion to 1.496 billion. This is not the cost of a complete attack.');
      svg.append('title').text('Published ECDSA.fail point-addition milestones');
      svg.append('desc').text('Q times T combines peak logical qubits and average executed Toffoli gates. Lines connect selected observations, not the complete leaderboard history.');
      svg.append('rect').attr('data-chart-frame','').attr('x',m.l).attr('y',m.t).attr('width',W-m.l-m.r).attr('height',H-m.t-m.b).attr('fill','none').attr('stroke','var(--border)');
      const yt=y.ticks(W<460?3:4);
      svg.append('g').selectAll('line').data(yt).join('line').attr('x1',m.l).attr('x2',W-m.r).attr('y1',y).attr('y2',y).attr('stroke','var(--border)').attr('opacity',0.45);
      const gx=svg.append('g').attr('transform','translate(0,'+(H-m.b)+')').call(d3.axisBottom(x).ticks(W<460?3:5).tickFormat(fmtDay).tickSize(4).tickPadding(8));
      const gy=svg.append('g').attr('transform','translate('+m.l+',0)').call(d3.axisLeft(y).tickValues(yt).tickFormat(d3.format('~g')).tickSize(0).tickPadding(8));
      gx.select('.domain').remove(); gy.select('.domain').remove(); gx.selectAll('line').attr('stroke','var(--border)');
      svg.append('text').attr('class','axis-title').attr('data-axis','x').attr('x',(m.l+W-m.r)/2).attr('y',H-7).attr('text-anchor','middle').text('Submission date (2026)');
      svg.append('text').attr('class','axis-title').attr('data-axis','y').attr('transform','translate(15,'+((m.t+H-m.b)/2)+') rotate(-90)').attr('text-anchor','middle').text('Q × T (billions)');
      svg.append('path').datum(D).attr('d',d3.line().x(function(d){return x(d.date);}).y(function(d){return y(d.score);})).attr('fill','none').attr('stroke','var(--viz-series-1)').attr('stroke-width',2);
      svg.append('g').selectAll('circle').data(D).join('circle').attr('cx',function(d){return x(d.date);}).attr('cy',function(d){return y(d.score);}).attr('r',r).attr('fill','var(--viz-series-1)');
      [D[0],D[D.length-1]].forEach(function(d,i){svg.append('text').attr('class','end-label').attr('x',x(d.date)+(i?-7:7)).attr('y',y(d.score)-12).attr('text-anchor',i?'end':'start').text(d.score.toFixed(2)+'B');});
      const guide=svg.append('line').attr('data-chart-hover-guide','').attr('y1',m.t).attr('y2',H-m.b).attr('stroke','var(--border)').attr('visibility','hidden');
      const mark=svg.append('circle').attr('data-chart-hover-marker','').attr('r',6).attr('fill','var(--viz-series-1)').attr('visibility','hidden');
      function show(d) {
        guide.attr('x1',x(d.date)).attr('x2',x(d.date)).attr('visibility','visible'); mark.attr('cx',x(d.date)).attr('cy',y(d.score)).attr('visibility','visible');
        tip.replaceChildren();
        const title=document.createElement('div');title.className='tip-heading';title.textContent=fmtFull(d.date);tip.appendChild(title);
        [['Logical qubits',fmtInt(d.q)],['Toffoli gates',fmtInt(d.t)],['Q × T',d.score.toFixed(3)+'B'],['Submission',d.id]].forEach(function(row){const el=document.createElement('div');el.className='tip-row';row.forEach(function(v){const s=document.createElement('span');s.textContent=v;el.appendChild(s);});tip.appendChild(el);});
        tip.hidden=false;
        const ox=plot.offsetLeft,oy=plot.offsetTop,tw=tip.offsetWidth,th=tip.offsetHeight;
        const left=Math.min(Math.max(4,ox+x(d.date)-tw/2),root.clientWidth-tw-4);
        const top=oy+(y(d.score)>H/2?Math.max(3,y(d.score)-th-13):Math.min(H-th-4,y(d.score)+16));
        tip.style.left=left+'px';tip.style.top=top+'px';
      }
      function hide(){tip.hidden=true;guide.attr('visibility','hidden');mark.attr('visibility','hidden');}
      hideCurrent=hide;
      svg.append('rect').attr('data-chart-hit','').attr('x',m.l).attr('y',m.t).attr('width',W-m.l-m.r).attr('height',H-m.t-m.b).attr('fill','transparent').on('pointermove pointerdown',function(event){const px=d3.pointer(event,svg.node())[0];show(D[nearest(D,x.invert(px))]);}).on('pointerleave',function(event){if(event.pointerType!=='touch')hide();});
      // The exposed data table provides a keyboard-accessible equivalent to pointer inspection.
      const labels=Array.from(svg.node().querySelectorAll('.tick text,.axis-title,.end-label'));
      const bounds=labels.map(function(el){return {el:el,b:el.getBoundingClientRect()};});
      bounds.filter(function(a){return a.el.classList.contains('end-label');}).forEach(function(a){if(bounds.some(function(b){return b.el!==a.el&&!b.el.classList.contains('end-label')&&a.b.left<b.b.right+4&&a.b.right+4>b.b.left&&a.b.top<b.b.bottom+4&&a.b.bottom+4>b.b.top;}))a.el.remove();});
    }
    new ResizeObserver(draw).observe(plot); draw();
  })();
  </script>
</div>
<figcaption>Selected milestones from May–July 2026, as published at the time of writing (November 2026), redrawn from the paper’s <a href="https://github.com/jieyilong/ecdsafail-supplemental-materials">supplemental data</a>. The score combines logical qubits with the number of certain quantum operations, called Toffoli gates. This measures one component of an attack—not the resources for a complete attack, hardware progress, or time remaining until Q-Day. <sup class="cite"><a href="https://arxiv.org/html/2609.09582v2">[1]</a><a href="https://github.com/jieyilong/ecdsafail-supplemental-materials">[2]</a></sup></figcaption>
</figure>
<p>Ethereum’s migration needs to account for improvements in both hardware and algorithms. Today’s attack estimates may change while the ecosystem prepares.</p>
<p>At <a href="https://forkcast.org/calls/acdc/191/">All Core Devs Consensus #191</a>, <a href="https://x.com/benjaminion_xyz">Ben Edgington</a> used a <a href="https://docs.google.com/presentation/d/1ACw10HrWT9FF-FZk1PhJgbzIorv3DbL6jpWKiynxbe0/htmlpresent">DEFCON framework</a> to discuss urgency. Our ethrex and ethlambda teams backed DEFCON 2: urgently reprioritizing around post-quantum readiness. This was a discussion framework, not an official network alert or an agreed upgrade schedule. <sup><a href="https://forkcast.org/calls/acdc/191/">[3]</a><a href="https://docs.google.com/presentation/d/1ACw10HrWT9FF-FZk1PhJgbzIorv3DbL6jpWKiynxbe0/htmlpresent">[4]</a></sup></p>
<h2>What is at risk for Ethereum?</h2>
<p>Ethereum uses cryptography to authorize actions, coordinate validators, verify proofs, and check data. Breaking those assumptions would have different consequences in each part of the system. These attacks need not become practical at the same time.</p>
<style>
.risk-table-wrap {
  --rt-border: color-mix(in srgb, currentColor 18%, transparent);
  --rt-muted: color-mix(in srgb, currentColor 6%, transparent);
  margin: 28px 0 32px; overflow-x: auto;
}
.risk-table-wrap .sr-only { position: absolute !important; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0,0,0,0); white-space: nowrap; border: 0; }
.risk-table-wrap table.risk-table { display: table !important; width: 100% !important; max-width: none !important; white-space: normal !important; background: none !important; border-collapse: collapse; margin: 0; font-size: 15px; line-height: 1.6; }
.risk-table-wrap .risk-table th, .risk-table-wrap .risk-table td { padding: 16px 14px !important; text-align: left; vertical-align: top; border: 0; border-bottom: 1px solid var(--rt-border); white-space: normal !important; }
.risk-table-wrap .risk-table thead th { font-size: 13px; font-weight: 600; background: var(--rt-muted); }
.risk-table-wrap .risk-table tbody th { width: 36%; font-weight: 500; }
@media (max-width: 480px) {
  .risk-table-wrap .risk-table { font-size: 14px; }
  .risk-table-wrap .risk-table th, .risk-table-wrap .risk-table td { padding: 12px 8px !important; }
  .risk-table-wrap .risk-table tbody th { width: 39%; }
  .risk-table-wrap .risk-table thead th { font-size: 12px; }
}
</style>
<div class="risk-table-wrap">
<table class="risk-table">
<caption class="sr-only">Cryptographic dependencies and the attacks they could enable</caption>
<thead><tr><th scope="col">Where the dependency sits</th><th scope="col">What a successful attack could enable</th></tr></thead>
<tbody>
<tr><th scope="row">User accounts — ECDSA</th><td>Signing transactions as the owner of an exposed key.</td></tr>
<tr><th scope="row">Applications — signed permissions</th><td>Forging token authorizations, orders, or other instructions accepted by contracts.</td></tr>
<tr><th scope="row">Consensus — BLS signatures</th><td>Impersonating validators, threatening finality, or producing slashable conflicting votes.</td></tr>
<tr><th scope="row">Rollups — curve-based proofs</th><td>Making a verifier accept an invalid state transition, including through a vulnerable proof wrapper.</td></tr>
<tr><th scope="row">Blob data — KZG commitments</th><td>Forging proofs that undermine the checks connecting data to its commitment.</td></tr>
</tbody>
</table>
</div>
<p>How much ETH depends on these assumptions? At the time of writing (November 2026), <a href="https://ethereum-risq-list.projecteleven.com/">work by Project Eleven</a> estimates that about 88 million ETH, roughly 72% of the total supply, is potentially exposed to a quantum attack.</p>
<p>The analysis covers accounts, staking, and contracts. An ordinary account counts as exposed once it has sent a transaction, since its signatures reveal its public key. Staked ETH follows whoever controls its withdrawals, with legacy BLS withdrawal credentials counted in full. For contracts, the analysis traces who can move funds or change the code: owners, multisig signers, proxy administrators, and governance.</p>
<style>
.p11-exposure {
  --p11-ink: currentColor;
  --p11-border: color-mix(in srgb, currentColor 18%, transparent);
  --p11-muted: color-mix(in srgb, currentColor 62%, transparent);
  --p11-track: color-mix(in srgb, currentColor 7%, transparent);
  --p11-exposed: var(--ghost-accent-color, #345cac);
  --p11-safe: color-mix(in srgb, currentColor 22%, transparent);
  margin: 32px 0; font-size: 14px; line-height: 1.45;
}
.p11-exposure h3 { margin: 0 0 4px; font-size: 18px; line-height: 1.4; font-weight: 600; }
.p11-exposure .p11-sub { margin: 0 0 18px; color: var(--p11-muted); font-size: 13px; }
.p11-exposure figcaption { margin-top: 16px; font-size: 13px; line-height: 1.6; color: var(--p11-muted); }
.p11-exposure figcaption a { color: inherit; text-decoration: underline; text-underline-offset: 2px; }
.p11-exposure .p11-legend { display: flex; flex-wrap: wrap; gap: 6px 18px; margin: 0 0 16px; font-size: 13px; }
.p11-exposure .p11-legend span::before { content: ''; display: inline-block; width: 10px; height: 10px; border-radius: 2px; margin-right: 6px; vertical-align: -1px; background: var(--p11-sw); }
.p11-exposure .p11-row { margin-bottom: 18px; }
.p11-exposure .p11-label { display: flex; justify-content: space-between; gap: 12px; margin-bottom: 6px; font-weight: 600; }
.p11-exposure .p11-share { font-weight: 400; color: var(--p11-muted); font-variant-numeric: tabular-nums; white-space: nowrap; }
.p11-exposure .p11-bar { display: flex; height: 22px; min-width: 40px; border-radius: 4px; overflow: hidden; }
.p11-exposure .p11-seg { display: block; height: 100%; }
.p11-exposure .p11-exp { background: var(--p11-exposed); }
.p11-exposure .p11-not { background: var(--p11-safe); }
.p11-exposure .p11-vals { display: flex; flex-wrap: wrap; gap: 4px 16px; margin-top: 5px; font-size: 13px; color: var(--p11-muted); font-variant-numeric: tabular-nums; }
.p11-exposure .p11-vals b { color: var(--p11-ink); font-weight: 600; }
</style>
<figure class="p11-exposure" aria-label="ETH exposure by category, from Project Eleven's Ethereum Risq List">
<h3>Where the exposed ETH sits</h3>
<p class="p11-sub">87.98M of 121.69M analyzed ETH (72.3%) is identified as exposed</p>
<div class="p11-legend"><span style="--p11-sw:var(--p11-exposed)">Exposed</span><span style="--p11-sw:var(--p11-safe)">Not exposed</span></div>
<div class="p11-row">
<div class="p11-label"><span>Accounts (EOAs)</span><span class="p11-share">54.9% of analyzed ETH</span></div>
<div class="p11-bar" style="width:100.00%">
<span class="p11-seg p11-exp" style="width:61.48%"></span><span class="p11-seg p11-not" style="width:38.52%"></span>
</div>
<div class="p11-vals"><span><b>41.09M</b> exposed</span><span>25.75M not exposed</span></div>
</div>
<div class="p11-row">
<div class="p11-label"><span>Staking (Beacon chain)</span><span class="p11-share">37.4% of analyzed ETH</span></div>
<div class="p11-bar" style="width:68.07%">
<span class="p11-seg p11-exp" style="width:92.11%"></span><span class="p11-seg p11-not" style="width:7.89%"></span>
</div>
<div class="p11-vals"><span><b>41.91M</b> exposed</span><span>3.59M not exposed</span></div>
</div>
<div class="p11-row">
<div class="p11-label"><span>Smart contracts</span><span class="p11-share">7.7% of analyzed ETH</span></div>
<div class="p11-bar" style="width:14.00%">
<span class="p11-seg p11-exp" style="width:53.31%"></span><span class="p11-seg p11-not" style="width:46.69%"></span>
</div>
<div class="p11-vals"><span><b>4.99M</b> exposed</span><span>4.37M not exposed</span></div>
</div>
<figcaption>“Not exposed” means no exposure was identified, not that the funds are safe. Source: <a href="https://ethereum-risq-list.projecteleven.com/">Project Eleven</a>.</figcaption>
</figure>
<p>Several of the largest balances on the list belong to shared infrastructure, such as staking withdrawal vaults, L2 bridges, and the reserves backing WETH. Their exposure is not one user’s problem: it reaches everyone whose funds sit behind them.</p>
<style>
.p11-shared {
  --p11-ink: currentColor;
  --p11-border: color-mix(in srgb, currentColor 18%, transparent);
  --p11-muted: color-mix(in srgb, currentColor 62%, transparent);
  --p11-track: color-mix(in srgb, currentColor 7%, transparent);
  --p11-exposed: var(--ghost-accent-color, #345cac);
  --p11-safe: color-mix(in srgb, currentColor 22%, transparent);
  margin: 32px 0; font-size: 14px; line-height: 1.45;
}
.p11-shared h3 { margin: 0 0 4px; font-size: 18px; line-height: 1.4; font-weight: 600; }
.p11-shared .p11-sub { margin: 0 0 18px; color: var(--p11-muted); font-size: 13px; }
.p11-shared figcaption { margin-top: 16px; font-size: 13px; line-height: 1.6; color: var(--p11-muted); }
.p11-shared figcaption a { color: inherit; text-decoration: underline; text-underline-offset: 2px; }
.p11-shared ol { list-style: none; margin: 0; padding: 0; }
.p11-shared li { display: grid; grid-template-columns: minmax(130px, 38%) 1fr 56px; align-items: center; gap: 12px; padding: 7px 0; border-bottom: 1px solid var(--p11-border); margin: 0; }
.p11-shared .p11-name { font-weight: 600; line-height: 1.3; }
.p11-shared .p11-name small { display: block; font-weight: 400; font-size: 12px; color: var(--p11-muted); }
.p11-shared .p11-track { display: block; height: 14px; background: var(--p11-track); border-radius: 3px; overflow: hidden; }
.p11-shared .p11-fill { display: block; height: 100%; background: var(--p11-exposed); }
.p11-shared .p11-num { text-align: right; font-variant-numeric: tabular-nums; }
@media (max-width: 480px) {
  .p11-shared li { grid-template-columns: 1fr 52px; row-gap: 5px; }
  .p11-shared .p11-track { grid-column: 1 / -1; grid-row: 2; }
}
</style>
<figure class="p11-shared" aria-label="Largest at-risk ETH balances held by staking, bridge and token contracts, from Project Eleven's Ethereum Risq List">
<h3>Largest at-risk balances in shared infrastructure</h3>
<p class="p11-sub">ETH held, selected labeled contracts</p>
<ol>
<li><span class="p11-name">Lido Withdrawal Vault<small>Staking</small></span><span class="p11-track"><span class="p11-fill" style="width:100.00%"></span></span><span class="p11-num">9.55M</span></li>
<li><span class="p11-name">Wrapped Ether (WETH)<small>Token reserve</small></span><span class="p11-track"><span class="p11-fill" style="width:21.69%"></span></span><span class="p11-num">2.07M</span></li>
<li><span class="p11-name">Base Portal<small>L2 bridge</small></span><span class="p11-track"><span class="p11-fill" style="width:8.57%"></span></span><span class="p11-num">818K</span></li>
<li><span class="p11-name">Arbitrum Bridge<small>L2 bridge</small></span><span class="p11-track"><span class="p11-fill" style="width:7.69%"></span></span><span class="p11-num">734K</span></li>
<li><span class="p11-name">Liquid Collective Withdrawal<small>Staking</small></span><span class="p11-track"><span class="p11-fill" style="width:2.87%"></span></span><span class="p11-num">274K</span></li>
<li><span class="p11-name">Robinhood Bridge<small>L2 bridge</small></span><span class="p11-track"><span class="p11-fill" style="width:2.75%"></span></span><span class="p11-num">263K</span></li>
<li><span class="p11-name">Ether.fi EigenPod<small>Restaking</small></span><span class="p11-track"><span class="p11-fill" style="width:2.72%"></span></span><span class="p11-num">259K</span></li>
<li><span class="p11-name">Kiln withdrawal recipient<small>Staking</small></span><span class="p11-track"><span class="p11-fill" style="width:2.06%"></span></span><span class="p11-num">197K</span></li>
<li><span class="p11-name">Mantle ReturnsReceiver<small>Staking</small></span><span class="p11-track"><span class="p11-fill" style="width:2.04%"></span></span><span class="p11-num">195K</span></li>
<li><span class="p11-name">Optimism ETHLockbox<small>L2 bridge</small></span><span class="p11-track"><span class="p11-fill" style="width:1.86%"></span></span><span class="p11-num">178K</span></li>
</ol>
<figcaption>Source: <a href="https://ethereum-risq-list.projecteleven.com/">Project Eleven</a>.</figcaption>
</figure>
<p>These figures describe a potential attack surface, not a demonstrated attack. An account marked as not exposed is not necessarily safe either: its key may already have appeared in an off-chain signature or on another chain.</p>
<h3>Execution: who can authorize an action?</h3>
<p>Ethereum’s ordinary user accounts rely on ECDSA signatures. Once an account signs a transaction, its public key can be recovered from that signature. A sufficiently capable quantum attacker could then derive the private key and sign new transactions as the account owner. <sup><a href="https://ethresear.ch/t/how-to-hard-fork-to-save-most-users-funds-in-a-quantum-emergency/18901">[5]</a></sup></p>
<p>A hardware wallet protects a private key from being extracted from the device. It cannot prevent an attacker from deriving that key from public information. Similarly, requiring several ECDSA signatures in a multisig does not remove the underlying cryptographic vulnerability.</p>
<p>The exposure also extends beyond transactions. Applications use signatures for token permissions, exchange orders, bridge messages, and other instructions. Ethereum’s <code>ecrecover</code> precompile helps contracts identify the account behind an ECDSA signature. If those signatures become forgeable, an attacker can submit a forged instruction through their own account. Replacing the victim’s transaction-signing scheme alone would not close that route. <sup><a href="https://eips.ethereum.org/EIPS/eip-8151">[6]</a></sup></p>
<p>A USDT or USDC balance held by an ECDSA-controlled account is exposed through that account. <a href="https://github.com/circlefin/stablecoin-evm/blob/master/doc/tokendesign.md">USDC’s design</a> also includes signed permissions and transfer authorizations, with ECDSA validation for ordinary accounts and contract-based validation for supported smart wallets.</p>
<p>Administrative permissions matter too. Compromising an account that can mint tokens, upgrade a contract, or change an oracle can affect many users at once. The same reasoning applies to bridge signers, L2 security councils, and wallet recovery mechanisms. Existing token allowances can also expose funds if an authorized spender is compromised.</p>
<p>For application developers, the inventory therefore includes every key that can authorize an action, including keys that users never interact with directly.</p>
<h3>Rollups: what proof does Ethereum actually verify?</h3>
<p>Ethereum provides precompiles for elliptic-curve operations that applications use to verify proofs. A cryptographic break would not make those operations calculate the wrong answer. It could let an attacker construct a false proof that passes the existing checks. <sup><a href="https://eips.ethereum.org/EIPS/eip-197">[7]</a></sup></p>
<p>For a rollup, that could mean accepting an invalid state transition or withdrawal.</p>
<p>Using STARKs somewhere in the proving pipeline does not settle the question. Some systems wrap a STARK in a pairing-based SNARK to reduce verification costs. The Ethereum contract then verifies the wrapper, introducing an elliptic-curve dependency. <sup><a href="https://starkware.co/blog/top-5-quantum-computing-myths-answered/">[8]</a></sup></p>
<style>
.proof-figure {
  --foreground: currentColor;
  --border: color-mix(in srgb, currentColor 18%, transparent);
  --muted: color-mix(in srgb, currentColor 6%, transparent);
  --muted-foreground: color-mix(in srgb, currentColor 62%, transparent);
  --popover: Canvas;
  --popover-foreground: CanvasText;
  --viz-series-1: var(--ghost-accent-color, #345cac);
  margin: 32px 0;
}
.proof-flow { max-width: 600px; margin: 0 auto; font-size: 14px; line-height: 1.45; }
.proof-origin { position: relative; width: min(220px, 70%); margin: 0 auto 48px; padding: 15px; text-align: center; background: var(--muted); border: 1px solid var(--border); border-radius: 6px; }
.proof-origin::after { content: ''; position: absolute; left: 50%; top: 100%; height: 25px; border-left: 1px solid var(--border); }
.proof-branches { position: relative; display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
.proof-branches::before { content: ''; position: absolute; left: calc(25% - 6px); right: calc(25% - 6px); top: -24px; border-top: 1px solid var(--border); }
.proof-branch { position: relative; display: flex; flex-direction: column; align-items: center; min-width: 0; }
.proof-branch::before { content: ''; position: absolute; top: -24px; left: 50%; height: 24px; border-left: 1px solid var(--border); }
.proof-node { display: flex; align-items: center; justify-content: center; min-height: 74px; width: 100%; padding: 12px; text-align: center; border: 1px solid var(--border); border-radius: 6px; }
.proof-result { background: var(--muted); }
.proof-connector { position: relative; height: 28px; width: 1px; background: var(--border); }
.proof-connector::after { content: ''; position: absolute; bottom: 1px; left: -3px; width: 7px; height: 7px; border-right: 1px solid var(--border); border-bottom: 1px solid var(--border); transform: rotate(45deg); }
.proof-connector-long { flex: 1; min-height: 130px; }
@media (max-width: 480px) {
  .proof-branches { gap: 16px; }
  .proof-branches::before { left: calc(25% - 4px); right: calc(25% - 4px); }
  .proof-node { min-height: 82px; padding: 10px 7px; }
}
</style>
<figure class="proof-figure" aria-label="Two ways to verify a STARK proof">
<div class="proof-flow" role="img" aria-label="A STARK proof has two verification routes. Direct verification on Ethereum depends on hash-based proof security. A pairing-based SNARK wrapper is verified by Ethereum and depends on elliptic-curve proof security.">
<div class="proof-origin">STARK proof</div>
<div class="proof-branches">
<div class="proof-branch">
<div class="proof-node">Direct verification on Ethereum</div>
<div class="proof-connector proof-connector-long" aria-hidden="true"></div>
<div class="proof-node proof-result">Hash-based proof security</div>
</div>
<div class="proof-branch">
<div class="proof-node">Pairing-based SNARK wrapper</div>
<div class="proof-connector" aria-hidden="true"></div>
<div class="proof-node">Ethereum verifies the wrapper</div>
<div class="proof-connector" aria-hidden="true"></div>
<div class="proof-node proof-result">Elliptic-curve proof security</div>
</div>
</div>
</div>
</figure>
<p>Direct STARK verification can provide a post-quantum foundation with suitable constructions and parameters. A pairing-based wrapper retains the quantum vulnerability of its elliptic-curve assumptions. Neither route, by itself, addresses the rollup’s account keys, bridge permissions, or data-availability dependencies. <sup><a href="https://starkware.co/blog/top-5-quantum-computing-myths-answered/">[8]</a></sup></p>
<h3>Consensus: who can speak for a validator?</h3>
<p>Ethereum validators use BLS signatures, and their public keys are public. If an attacker could derive the corresponding secret keys, they could forge validator messages, including block proposals and attestations.</p>
<p>With sufficient forged voting weight, an attacker could undermine finality. Conflicting forged messages could also satisfy the protocol’s slashing conditions, causing validators to be penalized for messages they never signed. <sup><a href="https://ethereum.github.io/consensus-specs/specs/phase0/beacon-chain/#process_attester_slashing">[9]</a></sup></p>
<p>Aggregation makes this particularly concerning. Ethereum combines signatures from multiple validators into one signature, checked against their combined public key. Recovering the secret corresponding to that aggregate public key would allow an attacker to forge a signature for the group without recovering every individual secret key. This follows from the same algebra that makes BLS aggregation possible. <sup><a href="https://eth2book.info/capella/part2/building_blocks/signatures/">[10]</a></sup></p>
<p>Conflicting aggregates could therefore implicate many validators at once.</p>
<p>BLS also supports randomness contributions and messages used by light clients, which follow the chain without running a full node. Those dependencies would need replacement too. <sup><a href="https://eips.ethereum.org/EIPS/eip-8450">[11]</a></sup></p>
<p>Validator signing authority and withdrawal authority are separate. Breaking a validator’s signing key does not automatically let an attacker redirect its withdrawals, although the withdrawal account may have its own vulnerable authorization mechanism.</p>
<h3>Data availability: are these the data that were committed?</h3>
<p>Ethereum uses KZG commitments to help verify blob data. These commitments depend on elliptic-curve cryptography too.</p>
<p>Breaking their assumptions could allow forged proofs, undermining the relationship between the data and the commitment the chain accepted. This matters for rollups regardless of whether their execution proofs are post-quantum.</p>
<p>Protecting blob data therefore requires replacing KZG or using another way to publish the data. <sup><a href="https://eips.ethereum.org/EIPS/eip-4844">[12]</a></sup></p>
<h2>What if the break happens before migration?</h2>
<p>The response depends heavily on the attack’s speed and cost. Recovering one key over several days creates a different emergency from recovering keys quickly enough to race pending transactions.</p>
<h3>Bunker mode: reducing public-key exposure</h3>
<p><a href="https://x.com/drakefjustin">Justin Drake</a>’s <a href="https://x.com/drakefjustin/status/2107837081313505768">bunker-mode proposal</a> would reduce exposure by moving funds between fresh addresses whose public keys remain hidden behind a hash. <a href="https://x.com/VitalikButerin">Vitalik Buterin</a>’s <a href="https://x.com/VitalikButerin/status/2108046549020557482">follow-up</a> explores a related approach for multisigs, rotating signers’ keys after each operation. <sup><a href="https://x.com/drakefjustin/status/2107837081313505768">[13]</a><a href="https://x.com/VitalikButerin/status/2108046549020557482">[14]</a></sup></p>
<p>These approaches depend on keeping public keys hidden and limiting their exposure when signing. An address that has never sent a transaction may still have exposed its key through an offchain signature or use on another chain. Fast key recovery could also let an attacker race a pending transaction.</p>
<p>Bunker mode could buy time for account migration. It would not repair BLS signatures, vulnerable proof systems, or KZG commitments.</p>
<h3>An emergency fork</h3>
<p>Vitalik’s <a href="https://ethresear.ch/t/how-to-hard-fork-to-save-most-users-funds-in-a-quantum-emergency/18901">2024 recovery-fork proposal</a> considers a more disruptive response: reverting attacked blocks, disabling traditional account transactions, and letting eligible users recover control by proving knowledge of secrets that a key-recovery attack would not reveal. <sup><a href="https://ethresear.ch/t/how-to-hard-fork-to-save-most-users-funds-in-a-quantum-emergency/18901">[5]</a></sup></p>
<p>Eligibility would depend on how keys were generated and which secrets owners retained. Such a fork would require new software and agreement on how to handle the attacked chain. Consensus and application vulnerabilities would still need separate responses.</p>
<p>These are contingency proposals. A prepared migration gives the ecosystem much more control over the outcome.</p>
<h2>Why migration has to start before a break</h2>
<p>Migration must establish new cryptographic authority and remove the old authority before attackers can use it. Once an old signature can be forged, it can no longer reliably establish which replacement key belongs to the legitimate owner.</p>
<p>As we wrote in our <a href="../mission-2028-ethereums-cryptography-cant-wait-for-q-day/">first post</a>, the direction discussed at the Ethereum L1 R&amp;D workshop favors hash-based signatures. Among the schemes being developed for post-quantum Ethereum are leanXMSS for validators and leanSPHINCS for user accounts. Both rely on hash functions for security. These are concrete candidates for replacing today’s signatures, though their parameters and deployment plans remain under discussion. <sup><a href="https://pq.ethereum.org/">[15]</a><a href="https://github.com/leanEthereum/sig.golf-dev">[16]</a></sup></p>
<p>For accounts, that means supporting new signatures <em>and</em> retiring every route through which the old key can authorize actions. A wallet that accepts post-quantum signatures remains exposed if its ECDSA key can still move funds, replace wallet code, or authorize instructions accepted by applications.</p>
<p><a href="https://eips.ethereum.org/EIPS/eip-8141">Frame transactions</a>, <a href="https://eips.ethereum.org/EIPS/eip-8298">SETCODEFROM</a>, and <a href="https://eips.ethereum.org/EIPS/eip-8151">restrictions on <code>ecrecover</code></a> address different parts of that transition. <a href="https://eips.ethereum.org/EIPS/eip-8288">EIP-8288</a> addresses the cost of larger post-quantum signatures through aggregation. These proposals remain subject to Ethereum’s upgrade process. <sup><a href="https://eips.ethereum.org/EIPS/eip-8141">[17]</a><a href="https://eips.ethereum.org/EIPS/eip-8298">[18]</a><a href="https://eips.ethereum.org/EIPS/eip-8151">[6]</a><a href="https://eips.ethereum.org/EIPS/eip-8288">[19]</a></sup></p>
<p>In <a href="https://github.com/lambdaclass/ethrex">ethrex</a>, our execution client, we implemented frame transactions early, as part of the <a href="../how-lambdaclass-is-working-in-the-ethereum-roadmap/">Hegotá features we have been prototyping</a>, and hosted a public testnet for application developers and other client teams. That work continued on the shared EthPandaOps devnet, helping test a transaction format that lets accounts adopt alternatives to ECDSA. <sup><a href="https://x.com/ethrex_client/status/2104892051779174463">[20]</a><a href="https://eips.ethereum.org/EIPS/eip-8141">[17]</a></sup></p>
<p>Validators likewise need to associate their existing identities with replacement keys or commitments while the authorization for doing so can still be trusted. The <a href="https://eips.ethereum.org/EIPS/eip-8450">proposed</a> <a href="https://github.com/ethereum/EIPs/pull/12609">key registries</a> aim to make that preparation possible before consensus switches. <sup><a href="https://eips.ethereum.org/EIPS/eip-8450">[11]</a></sup></p>
<p><a href="https://github.com/lambdaclass/ethlambda">ethlambda</a> began as a client for Lean Ethereum, built to explore post-quantum consensus. We have used it to <a href="../ethlambda-at-the-cambridge-workshops-post-quantum-signatures-fast-finality-and-formal-verification/">test hash-based signatures and their aggregation</a> in experimental networks with up to 4,096 validators. Alongside its <a href="../ethlambda-a-beacon-chain-client-for-post-quantum-ethereum/">support for today’s Beacon Chain</a>, we will keep using ethlambda to explore new cryptography and consensus designs. <sup><a href="../ethlambda-at-the-cambridge-workshops-post-quantum-signatures-fast-finality-and-formal-verification/">[21]</a><a href="../ethlambda-a-beacon-chain-client-for-post-quantum-ethereum/">[22]</a></sup></p>
<h3>Readiness comes before scale</h3>
<p><a href="https://ethlabs.org/writings/pqai27.html">Ethlabs’ pqai27 proposal</a> distinguishes readiness from full-scale operation. Readiness means post-quantum consensus and a migration route for every account, with reduced capacity if a break forces a switch. Full-scale operation also brings efficient post-quantum transactions and blobs. Ethlabs proposes readiness in 2027, with full scale as a stretch goal. <sup><a href="https://ethlabs.org/writings/pqai27.html">[23]</a></sup></p>
<p>The <a href="https://ethereum-magicians.org/t/an-ethlabs-view-on-post-quantum-and-post-ai-timelines-pqai27/30351">forum discussion</a> also calls for client hardening and qualifies its post-AI goal as <em>plausible</em>, rather than provable protection against unknown attacks. The timeline remains a proposal. <sup><a href="https://ethereum-magicians.org/t/an-ethlabs-view-on-post-quantum-and-post-ai-timelines-pqai27/30351">[24]</a></sup></p>
<h3>Readiness as soon as possible</h3>
<p>We believe Ethereum should reach readiness as early as it can. Every month without a migration route is a month in which a sudden break would leave users and validators with no safe way out. The work splits into two tracks, and both should move now.</p>
<p>Changes that do not require a hard fork should reach users first. A post-quantum key registry deployed as a contract lets users and operators commit to replacement keys today, while their current signatures can still be trusted to authorize that commitment. Shipping it early depends on settling two things before deployment: the shape of the contract, including what it stores and how other systems will read it, and the signature scheme, with suitable parameters. A registry built on the wrong interface or parameters would have to be redone, and every commitment made to it along with it.</p>
<p>Changes that require a hard fork, such as frame transactions and disabling ECDSA, belong in the next fork. That fork should be tightly scoped, so it can ship as soon as possible instead of waiting on unrelated features. In our <a href="../mission-2028-ethereums-cryptography-cant-wait-for-q-day/">first post</a>, we argued that reopening a recently agreed fork scope is worth its cost; keeping the new scope tight is what lets that decision pay off quickly. Readiness needs both tracks: the registry gives users a place to commit to their new keys, and the fork lets those keys take over.</p>
<h2>What comes next</h2>
<p>Ethereum’s exposure extends through accounts, applications, consensus, proofs, and data availability. Each dependency needs a migration or a fallback.</p>
<p>Our next post will focus on preparation: what users, wallet and application developers, validator operators, and L2 teams can do today; what depends on protocol upgrades; and what changes when those upgrades arrive.</p>
<p>The goal is to prepare while the existing cryptography can still be trusted to authorize the transition.</p>
<h2>Sources</h2>
<ol>
<li><a href="https://arxiv.org/html/2609.09582v2">ECDSA.Fail: Open Autoresearch for Optimizing Elliptic-Curve Point Addition in Shor’s Algorithm</a> — Long et al., September 2026.</li>
<li><a href="https://github.com/jieyilong/ecdsafail-supplemental-materials">ECDSA.Fail supplemental materials</a> — frozen milestone data, cutoff July 26, 2026.</li>
<li><a href="https://forkcast.org/calls/acdc/191/">All Core Devs Consensus #191</a> — November 12, 2026. <a href="https://eipsinsight.com/calls/acdc/191">Transcript and chat</a>; DEFCON discussion begins at 27:53, with the ethrex and ethlambda position in the chat at 00:33:06.</li>
<li><a href="https://docs.google.com/presentation/d/1ACw10HrWT9FF-FZk1PhJgbzIorv3DbL6jpWKiynxbe0/htmlpresent">From Devcon to DEFCON</a> — framework presented by <a href="https://x.com/benjaminion_xyz">Ben Edgington</a> at ACDC #191.</li>
<li><a href="https://ethresear.ch/t/how-to-hard-fork-to-save-most-users-funds-in-a-quantum-emergency/18901">How to hard-fork to save most users’ funds in a quantum emergency</a> — Vitalik Buterin, March 2024.</li>
<li><a href="https://eips.ethereum.org/EIPS/eip-8151">EIP-8151: Account Code Restricted ecRecover</a>.</li>
<li><a href="https://eips.ethereum.org/EIPS/eip-197">EIP-197: Precompiled contracts for optimal ate pairing check on the elliptic curve alt_bn128</a>.</li>
<li><a href="https://starkware.co/blog/top-5-quantum-computing-myths-answered/">Top 5 Quantum Computing Myths, Answered</a> — StarkWare.</li>
<li><a href="https://ethereum.github.io/consensus-specs/specs/phase0/beacon-chain/#process_attester_slashing">Ethereum consensus specifications: attester slashing</a>.</li>
<li><a href="https://eth2book.info/capella/part2/building_blocks/signatures/">Upgrading Ethereum: BLS Signatures</a>.</li>
<li><a href="https://eips.ethereum.org/EIPS/eip-8450">EIP-8450: Post-Quantum Consensus Key Registry</a>; <a href="https://github.com/ethereum/EIPs/pull/12609">the alternative registration proposal in PR #12609</a>.</li>
<li><a href="https://eips.ethereum.org/EIPS/eip-4844">EIP-4844: Shard Blob Transactions</a>.</li>
<li><a href="https://x.com/drakefjustin/status/2107837081313505768">Justin Drake’s bunker-mode proposal</a> — October 7, 2026.</li>
<li><a href="https://x.com/VitalikButerin/status/2108046549020557482">Vitalik Buterin’s follow-up on multisig key rotation</a> — October 8, 2026.</li>
<li><a href="https://pq.ethereum.org/">Post-Quantum Ethereum</a> — the validator signature roadmap and leanXMSS.</li>
<li>leanEthereum signature research: <a href="https://github.com/leanEthereum/sig.golf-dev">leanSPHINCS for Ethereum accounts</a> and <a href="https://github.com/leanEthereum/leanVM">leanVM’s leanXMSS and leanSPHINCS parameter sets</a>.</li>
<li><a href="https://eips.ethereum.org/EIPS/eip-8141">EIP-8141: Frame Transaction</a>.</li>
<li><a href="https://eips.ethereum.org/EIPS/eip-8298">EIP-8298: SETCODEFROM Code Reuse Instruction</a>.</li>
<li><a href="https://eips.ethereum.org/EIPS/eip-8288">EIP-8288: In-mempool signature and proof aggregation</a>.</li>
<li><a href="https://x.com/ethrex_client/status/2104892051779174463">ethrex joins the shared Frame Transactions devnet</a> — September 29, 2026; describes its earlier public testnet and participation by other client teams.</li>
<li><a href="../ethlambda-at-the-cambridge-workshops-post-quantum-signatures-fast-finality-and-formal-verification/">ethlambda at the Cambridge workshops: post-quantum signatures, fast finality, and formal verification</a> — LambdaClass, October 22, 2026.</li>
<li><a href="../ethlambda-a-beacon-chain-client-for-post-quantum-ethereum/">ethlambda: A Beacon Chain Client for Post-Quantum Ethereum</a> — LambdaClass, October 30, 2026.</li>
<li><a href="https://ethlabs.org/writings/pqai27.html">An Ethlabs view on post-quantum and post-AI timelines: pqai27</a> — <a href="https://x.com/casparschwa">Caspar Schwarz-Schilling</a>, November 11, 2026.</li>
<li><a href="https://ethereum-magicians.org/t/an-ethlabs-view-on-post-quantum-and-post-ai-timelines-pqai27/30351">pqai27: proposal and discussion on Ethereum Magicians</a> — includes the clarification on plausible post-AI resilience.</li>
<li><a href="https://ethereum-risq-list.projecteleven.com/">Ethereum Risq List</a> — Project Eleven.</li>
</ol>
