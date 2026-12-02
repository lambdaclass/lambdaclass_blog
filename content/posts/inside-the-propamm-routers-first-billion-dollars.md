+++
title = "Inside the PropAMM Router's first billion dollars"
date = 2026-11-20
path = "inside-the-propamm-routers-first-billion-dollars"
slug = "inside-the-propamm-routers-first-billion-dollars"
description = "In June, the PropAMM Router handled $154,288 across 375 swaps. We were still testing on mainnet. On November 16, less than six months later, it passed $1 billion. Routed through the PropAMM Router..."

[taxonomies]
tag = ["Ethereum", "PropAMM"]

[extra]
# Inline charts and scripts inflate Zola's word count; these are the prose figures.
reading_time = 11
word_count = 2225
authors = ["LambdaClass"]
feature_image = "/images/2026/inside-the-propamm-routers-first-billion-dollars/Screenshot-2026-11-20-at-18.53.24.png"
math = false
+++

<p>In June, the PropAMM Router handled $154,288 across 375 swaps. We were still testing on mainnet. On November 16, less than six months later, it passed $1 billion.</p>
<figure class="pamm pamm-hero">
<style>
.pamm{
  --pv-surface:#1a1c1f; --pv-border:rgba(255,255,255,.09);
  --pv-ink:#f0efec; --pv-ink2:#c3c2b7; --pv-muted:#8f8d86;
  --pv-grid:rgba(255,255,255,.07); --pv-axis:rgba(255,255,255,.2);
  --pv-s1:#3987e5; --pv-s2:#d95926; --pv-s3:#199e70; --pv-s4:#c98500; --pv-s5:#d55181; --pv-s6:#008300; --pv-s7:#9085e9;
  --pv-neutral:#6f737a; --pv-tip:#0d0e10; --pv-wash:rgba(255,255,255,.06);
  --pv-good:#0ca30c; --pv-bad:#d03b3b;
  box-sizing:border-box; position:relative; margin-left:0; margin-right:0; padding:22px 22px 16px;
  background:var(--pv-surface); border:1px solid var(--pv-border); border-radius:12px;
  color:var(--pv-ink); font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;
  font-size:14px; line-height:1.45; font-weight:400; letter-spacing:0; text-align:left;
  -webkit-font-smoothing:antialiased;
}
html[data-theme="light"] .pamm{
  --pv-surface:#fcfcfb; --pv-border:rgba(11,11,11,.1);
  --pv-ink:#0b0b0b; --pv-ink2:#52514e; --pv-muted:#7a7873;
  --pv-grid:#e8e7e1; --pv-axis:#c3c2b7;
  --pv-s1:#2a78d6; --pv-s2:#eb6834; --pv-s3:#1baf7a; --pv-s4:#eda100; --pv-s5:#e87ba4; --pv-s6:#008300; --pv-s7:#6250d6;
  --pv-neutral:#a3a19b; --pv-tip:#ffffff; --pv-wash:rgba(11,11,11,.05);
}
.pamm *, .pamm *::before, .pamm *::after{box-sizing:border-box}
.pamm .pamm-title{margin:0; font-size:17px; line-height:1.3; font-weight:600; color:var(--pv-ink)}
.pamm .pamm-sub{margin:4px 0 0; font-size:13.5px; line-height:1.45; color:var(--pv-ink2)}
.pamm .pamm-head{display:flex; flex-wrap:wrap; gap:10px 16px; align-items:flex-start; justify-content:space-between; margin-bottom:14px}
.pamm .pamm-head > div:first-child{flex:1 1 300px; min-width:0}
.pamm .pamm-seg{display:inline-flex; flex-wrap:wrap; padding:2px; border-radius:8px; background:var(--pv-wash); flex:0 0 auto}
.pamm .pamm-seg button{appearance:none; -webkit-appearance:none; margin:0; padding:5px 11px; border:0; border-radius:6px;
  background:transparent; color:var(--pv-ink2); font:inherit; font-size:12.5px; line-height:1.3; font-weight:500; cursor:pointer}
.pamm .pamm-seg button:hover{color:var(--pv-ink)}
.pamm .pamm-seg button[aria-pressed="true"]{background:var(--pv-ink); color:var(--pv-surface)}
.pamm button:focus-visible, .pamm .pamm-plot:focus-visible, .pamm summary:focus-visible{outline:2px solid var(--pv-s1); outline-offset:2px}
.pamm .pamm-plot{position:relative; width:100%; outline:none; touch-action:pan-y}
.pamm .pamm-plot svg{display:block; width:100%; height:auto; overflow:visible; max-width:none}
.pamm svg text{font-family:inherit; font-size:11.5px; fill:var(--pv-muted); font-variant-numeric:tabular-nums}
.pamm svg text.pamm-lab{fill:var(--pv-ink2); font-size:12px}
.pamm svg text.pamm-lab-strong{fill:var(--pv-ink); font-size:12px; font-weight:600}
.pamm svg .pamm-grid{stroke:var(--pv-grid); stroke-width:1; shape-rendering:crispEdges}
.pamm svg .pamm-axis{stroke:var(--pv-axis); stroke-width:1; shape-rendering:crispEdges}
.pamm svg .pamm-cross{stroke:var(--pv-axis); stroke-width:1; shape-rendering:crispEdges; pointer-events:none}
.pamm .pamm-legend{display:flex; flex-wrap:wrap; gap:6px 16px; margin:0 0 10px; padding:0; list-style:none; font-size:12.5px; color:var(--pv-ink2)}
.pamm .pamm-legend span{display:inline-flex; align-items:center; gap:6px; white-space:nowrap}
.pamm .pamm-legend i{display:inline-block; width:10px; height:10px; border-radius:2px; flex:0 0 auto}
.pamm .pamm-legend i.pamm-key-line{width:14px; height:2px; border-radius:1px}
.pamm .pamm-tip{position:absolute; z-index:5; top:0; left:0; min-width:150px; max-width:300px; padding:9px 11px; border-radius:8px;
  background:var(--pv-tip); border:1px solid var(--pv-border); box-shadow:0 6px 20px rgba(0,0,0,.35);
  font-size:12.5px; line-height:1.4; color:var(--pv-ink2); pointer-events:none; opacity:0; transition:opacity .08s linear}
.pamm .pamm-tip[data-on="1"]{opacity:1}
.pamm .pamm-tip-title{margin-bottom:5px; font-weight:600; color:var(--pv-ink)}
.pamm .pamm-tip-row{display:flex; align-items:center; gap:7px; justify-content:space-between}
.pamm .pamm-tip-row b{font-weight:600; color:var(--pv-ink); font-variant-numeric:tabular-nums; white-space:nowrap; margin-left:auto; padding-left:12px}
.pamm .pamm-tip-row i{display:inline-block; width:12px; height:2px; border-radius:1px; flex:0 0 auto}
.pamm .pamm-tip-row i.pamm-nokey{background:transparent}
.pamm .pamm-foot{margin:12px 0 0; padding:0; text-align:left; font-size:12px; line-height:1.45; color:var(--pv-muted)}
.pamm .pamm-foot a{color:var(--pv-ink2); text-decoration:underline}
.pamm details.pamm-data{margin-top:8px; font-size:12px; color:var(--pv-muted)}
.pamm details.pamm-data summary{display:inline-block; cursor:pointer; color:var(--pv-ink2); list-style:none; text-decoration:underline; text-underline-offset:2px}
.pamm details.pamm-data summary::-webkit-details-marker{display:none}
.pamm .pamm-table{margin-top:8px; max-height:260px; overflow:auto; border:1px solid var(--pv-border); border-radius:8px; font-variant-numeric:tabular-nums}
.pamm .pamm-tr{display:grid; grid-template-columns:var(--pamm-cols); gap:0 12px; padding:4px 10px; min-width:max-content}
.pamm .pamm-tr > span{white-space:nowrap; text-align:right; color:var(--pv-ink2)}
.pamm .pamm-tr > span:first-child{text-align:left}
.pamm .pamm-tr.pamm-th{position:sticky; top:0; background:var(--pv-surface); border-bottom:1px solid var(--pv-border)}
.pamm .pamm-tr.pamm-th > span{color:var(--pv-muted); font-weight:600; white-space:normal}
@media (max-width:520px){
  .pamm{padding:16px 14px 12px; border-radius:10px}
  .pamm .pamm-title{font-size:16px}
}
@media (prefers-reduced-motion:reduce){ .pamm *{transition:none !important; animation:none !important} }
.pamm-hero .pamm-eyebrow{font-size:12.5px; font-weight:600; letter-spacing:.06em; text-transform:uppercase; color:var(--pv-muted)}
.pamm-hero .pamm-heronum{margin:6px 0 2px; font-size:clamp(34px,9.2vw,64px); line-height:1.05; font-weight:650; letter-spacing:-.02em; color:var(--pv-ink)}
.pamm-hero .pamm-when{font-size:13.5px; color:var(--pv-ink2)}
.pamm-hero .pamm-kpis{display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:10px; margin:18px 0 22px; padding:14px 0; border-top:1px solid var(--pv-border); border-bottom:1px solid var(--pv-border)}
.pamm-hero .pamm-kpis b{display:block; font-size:21px; line-height:1.2; font-weight:600; color:var(--pv-ink)}
.pamm-hero .pamm-kpis span{display:block; margin-top:2px; font-size:12.5px; line-height:1.35; color:var(--pv-muted)}
.pamm-hero .pamm-dot{transition:opacity .4s ease-out}
@media (max-width:520px){ .pamm-hero .pamm-kpis{grid-template-columns:repeat(2,minmax(0,1fr)); gap:14px 10px} }
</style>
<div class="pamm-eyebrow">Routed through the PropAMM Router</div>
<div class="pamm-heronum" data-target="1000000000">$1,000,000,000</div>
<div class="pamm-when">crossed on November 16, 2026 at 00:43 UTC, in block 26,424,069</div>
<div class="pamm-kpis">
<div><b>82,756</b><span>swaps to date</span></div>
<div><b>167 days</b><span>from the first swap to $1B</span></div>
<div><b>11</b><span>PropAMM venues behind one address</span></div>
<div><b>$117.2M</b><span>best week so far (Nov 9–15)</span></div>
</div>
<div class="pamm-head">
<div>
<div class="pamm-title" role="heading" aria-level="3">The road to a billion</div>
<p class="pamm-sub">USD volume through the router since its first swap on June 1, 2026. Hover or tap to read any day.</p>
</div>
<div data-slot="controls"></div>
</div>
<div class="pamm-plot" tabindex="0" role="img" aria-label="Cumulative USD volume through the PropAMM Router from June 1, 2026 to November 16, 2026, reaching one billion dollars on November 16, 2026."></div>
<figcaption class="pamm-foot">Source: the router's <code>Swapped</code> events, on-chain. USD value is taken from the stablecoin leg of each swap. Days are UTC; data through Nov 16, 2026, 22:23 UTC.</figcaption>
<script>
(function () {
  const root = document.currentScript.closest('.pamm');
  const D = {"days":[["2026-06-01",160,5],["2026-06-02",38,1],["2026-06-03",38,9],["2026-06-04",90,56],["2026-06-05",490,40],["2026-06-06",20197,39],["2026-06-07",5645,7],["2026-06-08",27,27],["2026-06-09",26,27],["2026-06-10",34,34],["2026-06-11",142,23],["2026-06-12",0,0],["2026-06-13",38,6],["2026-06-14",0,0],["2026-06-15",0,0],["2026-06-16",28215,21],["2026-06-17",3041,3],["2026-06-18",68,35],["2026-06-19",13761,2],["2026-06-20",21400,3],["2026-06-21",961,1],["2026-06-22",0,0],["2026-06-23",11843,4],["2026-06-24",0,0],["2026-06-25",10258,5],["2026-06-26",5887,5],["2026-06-27",0,0],["2026-06-28",500,1],["2026-06-29",16718,4],["2026-06-30",14710,17],["2026-07-01",2002,2],["2026-07-02",86679,14],["2026-07-03",1524596,500],["2026-07-04",932814,371],["2026-07-05",570149,390],["2026-07-06",566036,207],["2026-07-07",459305,188],["2026-07-08",2309917,778],["2026-07-09",1041883,431],["2026-07-10",1329804,529],["2026-07-11",579170,392],["2026-07-12",325117,327],["2026-07-13",757438,340],["2026-07-14",1688906,375],["2026-07-15",978227,397],["2026-07-16",1141920,317],["2026-07-17",899730,388],["2026-07-18",583895,265],["2026-07-19",693090,252],["2026-07-20",1447700,303],["2026-07-21",1244111,412],["2026-07-22",653098,484],["2026-07-23",812462,330],["2026-07-24",857191,364],["2026-07-25",1034397,533],["2026-07-26",1566371,438],["2026-07-27",1782962,556],["2026-07-28",1083681,514],["2026-07-29",817560,416],["2026-07-30",1581831,528],["2026-07-31",1217424,572],["2026-08-01",685702,669],["2026-08-02",1021721,533],["2026-08-03",1006325,661],["2026-08-04",569916,418],["2026-08-05",462530,387],["2026-08-06",2177071,468],["2026-08-07",3324303,497],["2026-08-08",827387,247],["2026-08-09",764307,339],["2026-08-10",2017565,398],["2026-08-11",2443383,436],["2026-08-12",3580831,477],["2026-08-13",2762296,401],["2026-08-14",2260870,315],["2026-08-15",1148418,367],["2026-08-16",1828188,546],["2026-08-17",4492640,695],["2026-08-18",6850924,669],["2026-08-19",14461487,1189],["2026-08-20",13176795,1188],["2026-08-21",20749854,888],["2026-08-22",18327788,990],["2026-08-23",15321153,1329],["2026-08-24",15997206,1038],["2026-08-25",14482720,1036],["2026-08-26",8505789,868],["2026-08-27",14106301,924],["2026-08-28",18122525,1161],["2026-08-29",9894365,917],["2026-08-30",10083144,942],["2026-08-31",13361802,633],["2026-09-01",12744415,830],["2026-09-02",13439427,773],["2026-09-03",19088348,952],["2026-09-04",20292276,930],["2026-09-05",8952278,669],["2026-09-06",13770373,983],["2026-09-07",10512426,887],["2026-09-08",13833020,943],["2026-09-09",18604479,875],["2026-09-10",12755958,753],["2026-09-11",14446668,911],["2026-09-12",8693779,943],["2026-09-13",12923934,1278],["2026-09-14",12622282,974],["2026-09-15",12622324,1127],["2026-09-16",14285262,910],["2026-09-17",19350558,907],["2026-09-18",12954403,659],["2026-09-19",6053479,269],["2026-09-20",6107558,487],["2026-09-21",19120487,421],["2026-09-22",12867553,529],["2026-09-23",12671638,622],["2026-09-24",7001565,481],["2026-09-25",9249684,368],["2026-09-26",4113822,589],["2026-09-27",3489742,753],["2026-09-28",9547360,415],["2026-09-29",4807090,355],["2026-09-30",4756503,464],["2026-10-01",5082415,306],["2026-10-02",5531433,385],["2026-10-03",1798244,338],["2026-10-04",1387543,490],["2026-10-05",6214556,419],["2026-10-06",5582352,319],["2026-10-07",9219272,432],["2026-10-08",10139867,397],["2026-10-09",6073696,364],["2026-10-10",3820600,319],["2026-10-11",3543672,343],["2026-10-12",9680001,514],["2026-10-13",5969187,497],["2026-10-14",2980891,260],["2026-10-15",9856598,436],["2026-10-16",3265012,312],["2026-10-17",2721939,193],["2026-10-18",4008497,449],["2026-10-19",4244574,352],["2026-10-20",7447907,355],["2026-10-21",12232234,680],["2026-10-22",9617963,608],["2026-10-23",6435515,668],["2026-10-24",4925479,656],["2026-10-25",2303321,627],["2026-10-26",10752155,682],["2026-10-27",6260768,656],["2026-10-28",8509528,692],["2026-10-29",9068358,639],["2026-10-30",8903808,539],["2026-10-31",2171566,223],["2026-11-01",3211259,858],["2026-11-02",13645293,842],["2026-11-03",8039517,717],["2026-11-04",12918007,908],["2026-11-05",15124974,833],["2026-11-06",9967167,840],["2026-11-07",6363531,677],["2026-11-08",16524505,941],["2026-11-09",19320339,1184],["2026-11-10",20021385,1067],["2026-11-11",21779380,850],["2026-11-12",12793864,723],["2026-11-13",20449180,863],["2026-11-14",15082271,492],["2026-11-15",7738627,323],["2026-11-16",9447896,517]],"hitos":[{"v":100000000.0,"d":81.189,"iso":"2026-08-21","label":"$100M"},{"v":250000000.0,"d":91.555,"iso":"2026-08-31","label":"$250M"},{"v":500000000.0,"d":109.381,"iso":"2026-09-18","label":"$500M"},{"v":750000000.0,"d":146.507,"iso":"2026-10-25","label":"$750M"},{"v":1000000000.0,"d":168.03,"iso":"2026-11-16","label":"$1B"}],"partial":true,"total":1009393896,"cut":168.933,"record":{"i":163}};
// Helpers compartidos. build.py los incrusta dentro del IIFE de cada tarjeta,
// así que nada de esto queda en el scope global de la página.
// El blog carga MathJax en todas las páginas, con `$…$` como fórmula: un párrafo con dos
// montos en dólares se vuelve una fórmula en cursiva. Cualquiera de las tarjetas marca el
// cuerpo del post para que MathJax no lo procese. Llega a tiempo porque MathJax espera al
// evento load de la página, y las tarjetas corren mientras se lee el HTML.
(root.closest('.gh-content') || root.parentElement)?.classList.add('tex2jax_ignore');
const NS = 'http://www.w3.org/2000/svg';
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
// Sin animaciones si el lector las desactivó (o si la vista previa lo pide para las capturas).
const STILL = window.PAMM_STILL === true || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
function mk(ns, tag, attrs, kids) {
  const e = ns ? document.createElementNS(ns, tag) : document.createElement(tag);
  for (const k in attrs || {}) {
    const v = attrs[k];
    if (v == null) continue;
    if (k === 'text') e.textContent = v;            // los nombres son datos: siempre textContent
    else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v);
  }
  (kids || []).forEach(c => { if (c != null) e.append(c); });
  return e;
}
const h = (tag, attrs, ...kids) => mk(null, tag, attrs, kids.flat());
const s = (tag, attrs, ...kids) => mk(NS, tag, attrs, kids.flat());
const fmt = {
  int: v => Math.round(v).toLocaleString('en-US'),
  usd(v) {                                           // compacto: $21.8M, $1.01B, $950K
    const a = Math.abs(v);
    if (a >= 1e9) return '$' + (v / 1e9).toFixed(a >= 1e10 ? 1 : 2) + 'B';
    if (a >= 1e6) return '$' + (v / 1e6).toFixed(a >= 1e8 ? 0 : 1) + 'M';
    if (a >= 1e3) return '$' + (v / 1e3).toFixed(a >= 1e5 ? 0 : 1) + 'K';
    return '$' + v.toFixed(0);
  },
  usdFull: v => '$' + Math.round(v).toLocaleString('en-US'),
  axis(v) {                                          // ticks del eje: $0, $250M, $1B, $5K
    if (v === 0) return '$0';
    if (v >= 1e9) return '$' + +(v / 1e9).toFixed(2) + 'B';
    if (v >= 1e6) return '$' + +(v / 1e6).toFixed(1) + 'M';
    if (v >= 1e3) return '$' + +(v / 1e3).toFixed(1) + 'K';
    return '$' + v;
  },
  pct: (v, d) => v.toFixed(d == null ? 1 : d) + '%',
  date(iso) { const p = iso.split('-'); return MONTHS[+p[1] - 1] + ' ' + (+p[2]); },
  dateLong(iso) { const p = iso.split('-'); return MONTHS[+p[1] - 1] + ' ' + (+p[2]) + ', ' + p[0]; },
};
// Ticks «lindos» de 0 a max: devuelve {step, max, ticks}.
function niceTicks(max, n) {
  const raw = max / (n || 4), mag = Math.pow(10, Math.floor(Math.log10(raw))), r = raw / mag;
  const step = (r <= 1 ? 1 : r <= 2 ? 2 : r <= 2.5 ? 2.5 : r <= 5 ? 5 : 10) * mag;
  const top = Math.ceil(max / step - 1e-9) * step, ticks = [];
  for (let v = 0; v <= top + step / 2; v += step) ticks.push(v);
  return { step, max: top, ticks };
}
// Índices donde arranca cada mes en una lista de fechas ISO (para el eje X).
const monthStarts = dates => dates.map((d, i) => (d.slice(8) === '01' ? i : -1)).filter(i => i >= 0);
// Tooltip único por tarjeta. rows: [{key: color|null, label, value}]
function makeTip(root) {
  const el = h('div', { class: 'pamm-tip', role: 'status', 'aria-live': 'polite' });
  root.append(el);
  return {
    show(x, y, title, rows) {
      el.replaceChildren(h('div', { class: 'pamm-tip-title', text: title }), ...rows.map(r => {
        const key = h('i', { class: r.key ? '' : 'pamm-nokey' });
        if (r.key) key.style.background = r.key;
        return h('div', { class: 'pamm-tip-row' }, key, h('span', { text: r.label }), h('b', { text: r.value }));
      }));
      el.dataset.on = '1';
      const W = root.clientWidth, w = el.offsetWidth, hh = el.offsetHeight;
      let left = x + 14; if (left + w > W - 4) left = x - w - 14; if (left < 4) left = 4;
      let top = y - hh - 12; if (top < 4) top = y + 16;
      el.style.transform = 'translate(' + Math.round(left) + 'px,' + Math.round(top) + 'px)';
    },
    hide() { el.dataset.on = '0'; },
  };
}
// Control segmentado: opts = [[valor, etiqueta], ...]
function segmented(label, opts, current, onChange) {
  const box = h('div', { class: 'pamm-seg', role: 'group', 'aria-label': label });
  opts.forEach(([val, text]) => {
    box.append(h('button', {
      type: 'button', text, 'aria-pressed': String(val === current),
      onclick() {
        box.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === this)));
        onChange(val);
      },
    }));
  });
  return box;
}
function legend(items, line) {                       // items: [[color, etiqueta], ...]
  return h('div', { class: 'pamm-legend' }, items.map(([color, text]) => {
    const key = h('i', { class: line ? 'pamm-key-line' : '' });
    key.style.background = color;
    return h('span', {}, key, document.createTextNode(text));
  }));
}
// Vista de tabla: el gemelo accesible de cada gráfico. Sin <table>, porque el
// tema del blog le pone estilos pesados a las tablas dentro del post.
function dataTable(cols, rows) {
  // Con muchas columnas, anchos fijos (y scroll horizontal): así encabezado y filas quedan alineados.
  const grid = cols.length > 5 ? '104px repeat(' + (cols.length - 1) + ', 108px)'
    : 'minmax(90px,1.2fr) ' + cols.slice(1).map(() => 'minmax(70px,1fr)').join(' ');
  const row = (cells, head) => {
    const r = h('div', { class: 'pamm-tr' + (head ? ' pamm-th' : ''), role: 'row' },
      cells.map(c => h('span', { role: head ? 'columnheader' : 'cell', text: String(c) })));
    r.style.setProperty('--pamm-cols', grid);
    return r;
  };
  return h('details', { class: 'pamm-data' },
    h('summary', { text: 'View the data as a table' }),
    h('div', { class: 'pamm-table', role: 'table', tabindex: '0' }, row(cols, true), rows.map(r => row(r))));
}
// Lectura con mouse, con el dedo (tap o arrastre) y con foco de teclado.
// onPoint recibe la posición dentro del gráfico. Con el dedo no hay «leave» al
// levantarlo: el tooltip queda hasta que se toca fuera del gráfico.
function bindHover(plot, onPoint, onLeave) {
  const at = e => { const b = plot.getBoundingClientRect(); onPoint(e.clientX - b.left, e.clientY - b.top); };
  plot.onpointerdown = at;
  plot.onpointermove = at;
  plot.onpointerleave = e => { if (e.pointerType !== 'touch') onLeave(); };
  plot.onblur = onLeave;
  plot._leave = onLeave;
  if (!plot.dataset.bound) {                         // una sola vez, aunque el gráfico se redibuje
    plot.dataset.bound = '1';
    document.addEventListener('pointerdown', e => { if (!plot.contains(e.target) && plot._leave) plot._leave(); });
  }
}
// Redibuja cuando cambia el ancho del contenedor.
function onWidth(el, fn) {
  let last = -1, raf = 0;
  const run = () => { const w = Math.round(el.clientWidth); if (w && w !== last) { last = w; fn(w); } };
  if (window.ResizeObserver) new ResizeObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(run); }).observe(el);
  else window.addEventListener('resize', run);
  run();
}
function onceVisible(el, fn) {
  if (!window.IntersectionObserver) return fn();
  const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); fn(); } }, { threshold: 0.35 });
  io.observe(el);
}
  const plot = root.querySelector('.pamm-plot');
  const tip = makeTip(plot);
  const N = D.days.length;
  const dates = D.days.map(d => d[0]), vol = D.days.map(d => d[1]), swaps = D.days.map(d => d[2]);
  const cum = []; vol.reduce((a, v, i) => (cum[i] = a + v), 0);
  const nFull = D.partial ? N - 1 : N;                  // el último día puede estar incompleto
  const avg7 = vol.map((_, i) => { let a = 0, n = 0; for (let j = Math.max(0, i - 6); j <= i; j++) { a += vol[j]; n++; } return a / n; });
  const usdM = v => '$' + (v / 1e6).toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + 'M';
  let mode = 'cum', idx = -1, drawn = false, visible = false, lastW = 0;
  const subEl = root.querySelector('.pamm-sub'), subCum = subEl.textContent;
  const subDay = 'Daily USD volume (bars) and its 7-day average (line). Hover or tap to read any day.';
  root.querySelector('[data-slot="controls"]').append(
    segmented('Chart view', [['cum', 'Cumulative'], ['day', 'Daily']], mode, v => { mode = v; idx = -1; tip.hide(); subEl.textContent = v === 'cum' ? subCum : subDay; render(lastW); }));
  function render(W) {
    lastW = W;
    const small = W < 460, H = small ? 250 : 330;
    const m = { l: 46, r: 12, t: 26, b: 26 }, iw = W - m.l - m.r, ih = H - m.t - m.b;
    const x = d => m.l + (d / N) * iw;                   // d = días desde el primer día (fraccionario)
    const yMax = mode === 'cum' ? Math.max(D.total, 1e9) * 1.06 : niceTicks(Math.max(...vol.slice(0, nFull)), 5).max;
    const y = v => m.t + ih - (v / yMax) * ih;
    const yt = mode === 'cum' ? [0, 2.5e8, 5e8, 7.5e8, 1e9] : niceTicks(Math.max(...vol.slice(0, nFull)), 5).ticks;
    const svg = s('svg', { viewBox: '0 0 ' + W + ' ' + H, width: W, height: H, 'aria-hidden': 'true' });
    yt.forEach(v => {
      svg.append(s('line', { class: v === 0 ? 'pamm-axis' : 'pamm-grid', x1: m.l, x2: W - m.r, y1: y(v), y2: y(v) }));
      svg.append(s('text', { x: m.l - 8, y: y(v) + 4, 'text-anchor': 'end', text: fmt.axis(v) }));
    });
    monthStarts(dates).forEach(i => {
      svg.append(s('line', { class: 'pamm-axis', x1: x(i), x2: x(i), y1: m.t + ih, y2: m.t + ih + 4 }));
      svg.append(s('text', { x: x(i) + 4, y: H - 6, text: MONTHS[+dates[i].slice(5, 7) - 1] }));
    });
    if (mode === 'cum') {
      // punto k = acumulado al cierre del día k; el último llega sólo hasta el corte
      const pts = [[x(0), y(0)]];
      for (let i = 0; i < N; i++) pts.push([x(i === N - 1 ? D.cut : i + 1), y(cum[i])]);
      const line = 'M' + pts.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join('L');
      const lastX = pts[pts.length - 1][0];
      svg.append(s('path', { d: line + 'L' + lastX.toFixed(1) + ',' + y(0) + 'L' + x(0) + ',' + y(0) + 'Z', fill: 'var(--pv-s1)', opacity: '.1' }));
      const path = s('path', { d: line, fill: 'none', stroke: 'var(--pv-s1)', 'stroke-width': 2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' });
      svg.append(path);
      const dots = D.hitos.map((hito, k) => {
        const px = x(hito.d), py = y(hito.v), last = k === D.hitos.length - 1;
        const g = s('g', { class: 'pamm-dot' },
          s('circle', { cx: px, cy: py, r: last ? 6 : 5, fill: 'var(--pv-s1)', stroke: 'var(--pv-surface)', 'stroke-width': 2 }),
          s('text', { class: last ? 'pamm-lab-strong' : 'pamm-lab', x: px - 10, y: py - 9, 'text-anchor': 'end',
            text: hito.label + (small && !last ? '' : ' · ' + fmt.date(hito.iso)) }));
        svg.append(g);
        return g;
      });
      if (!drawn && visible && !STILL && path.getTotalLength) {   // se dibuja una sola vez
        const len = path.getTotalLength();
        path.style.strokeDasharray = len; path.style.strokeDashoffset = len;
        dots.forEach(g => { g.style.opacity = 0; });
        requestAnimationFrame(() => requestAnimationFrame(() => {
          path.style.transition = 'stroke-dashoffset 1.7s cubic-bezier(.3,.6,.3,1)';
          path.style.strokeDashoffset = 0;
          dots.forEach((g, k) => setTimeout(() => { g.style.opacity = 1; }, 1700 * (D.hitos[k].d / N)));
          setTimeout(() => { path.style.strokeDasharray = 'none'; }, 1900);
        }));
      }
      if (visible) drawn = true;
    } else {
      const bw = Math.max(1, iw / N - 1);
      for (let i = 0; i < nFull; i++) {
        if (vol[i] <= 0) continue;
        svg.append(s('rect', { x: x(i) + 0.5, y: y(vol[i]), width: bw, height: Math.max(0.5, y(0) - y(vol[i])), fill: 'var(--pv-s1)', opacity: '.38' }));
      }
      const pts = []; for (let i = 0; i < nFull; i++) pts.push((x(i + 0.5)).toFixed(1) + ',' + y(avg7[i]).toFixed(1));
      svg.append(s('path', { d: 'M' + pts.join('L'), fill: 'none', stroke: 'var(--pv-s1)', 'stroke-width': 2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }));
      const r = D.record;
      svg.append(s('text', { class: 'pamm-lab', x: x(r.i + 0.5) - 6, y: y(vol[r.i]) - 6, 'text-anchor': 'end', text: 'Record: ' + fmt.usd(vol[r.i]) + ' · ' + fmt.date(dates[r.i]) }));
    }
    const cross = s('line', { class: 'pamm-cross', y1: m.t, y2: m.t + ih, visibility: 'hidden' });
    const mark = s('circle', { r: 4.5, fill: 'var(--pv-s1)', stroke: 'var(--pv-surface)', 'stroke-width': 2, visibility: 'hidden', 'pointer-events': 'none' });
    svg.append(cross, mark);
    plot.querySelector('svg') ? plot.replaceChild(svg, plot.querySelector('svg')) : plot.prepend(svg);
    const maxI = mode === 'cum' ? N - 1 : nFull - 1;
    function focusDay(i) {
      idx = Math.max(0, Math.min(maxI, i));
      const px = mode === 'cum' ? x(idx === N - 1 ? D.cut : idx + 1) : x(idx + 0.5);
      const py = mode === 'cum' ? y(cum[idx]) : y(avg7[idx]);
      cross.setAttribute('x1', px); cross.setAttribute('x2', px); cross.setAttribute('visibility', 'visible');
      mark.setAttribute('cx', px); mark.setAttribute('cy', py); mark.setAttribute('visibility', 'visible');
      const partial = D.partial && idx === N - 1;
      const rows = mode === 'cum'
        ? [{ key: 'var(--pv-s1)', label: 'Cumulative', value: usdM(cum[idx]) }, { label: partial ? 'This day so far' : 'This day', value: usdM(vol[idx]) }, { label: 'Swaps', value: fmt.int(swaps[idx]) }]
        : [{ label: 'Volume', value: usdM(vol[idx]) }, { key: 'var(--pv-s1)', label: '7-day average', value: usdM(avg7[idx]) }, { label: 'Swaps', value: fmt.int(swaps[idx]) }];
      tip.show(px, py, fmt.dateLong(dates[idx]) + (partial ? ' (partial)' : ''), rows);
    }
    const leave = () => { idx = -1; cross.setAttribute('visibility', 'hidden'); mark.setAttribute('visibility', 'hidden'); tip.hide(); };
    bindHover(plot, px => {
      const d = ((px - m.l) / iw) * N;
      focusDay(Math.floor(mode === 'cum' ? d - 0.5 : d));
    }, leave);
    plot.onkeydown = e => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      focusDay((idx < 0 ? maxI + (e.key === 'ArrowLeft' ? 1 : 0) : idx) + (e.key === 'ArrowLeft' ? -1 : 1));
    };
  }
  onWidth(plot, render);
  root.querySelector('.pamm-foot').after(dataTable(['Date (UTC)', 'Volume', 'Swaps', 'Cumulative'],
    D.days.map((d, i) => [d[0] + (D.partial && i === N - 1 ? ' (partial)' : ''), fmt.usdFull(d[1]), fmt.int(d[2]), fmt.usdFull(cum[i])])));
  // El número grande cuenta hasta el hito cuando entra en pantalla; sin JS queda el valor final.
  const big = root.querySelector('.pamm-heronum'), target = +big.dataset.target;
  onceVisible(root, () => {
    visible = true; render(lastW);
    if (STILL) return;
    const t0 = performance.now(), dur = 1700;
    (function tick(now) {
      const p = Math.max(0, Math.min(1, (now - t0) / dur)), e = 1 - Math.pow(1 - p, 4);
      big.textContent = fmt.usdFull(target * e);
      if (p < 1) requestAnimationFrame(tick);
    })(t0);
  });
})();
</script>
</figure>
<p>Most of that growth came in bursts. New makers joined, larger orders started arriving, and weekly volume increased almost sixfold in the middle of August. Then one of the largest venues stopped filling, and volume fell for several weeks. November has since brought our busiest week yet, at $117.2 million.</p>
<p>As that flow grew, we worked with makers, builders and aggregators to get more orders filled at the prices makers were offering. That meant getting fresh updates into blocks, investigating failed quotes and following contract redeployments. It also gave us a closer view of how the router's execution model works in practice, as orders pass from an aggregator's initial quote to the trade that actually lands on-chain.</p>
<p>The billion is all volume through the router. About $110 million of it went to the Uniswap fallback; the other $899 million was filled by the eleven PropAMMs behind the router. In total, those PropAMMs have filled about $13 billion, so about 7% of their volume arrived through the router. Makers receive substantial flow through other routes.</p>
<p>The same distinction applies to our <a href="../propamms-pushing-ethereum-to-the-next-level-of-finance/">July introduction</a>: the $546 million reported there covered the PropAMM ecosystem. The router itself had handled about $12 million then.</p>
<h2 id="from-a-quote-to-an-executed-swap">From a quote to an executed swap</h2>
<p>A PropAMM lets a market maker supply a pool's prices rather than deriving them from a curve. The maker streams signed price updates to block builders, who put them on-chain ahead of the swaps that use them. Prices can change several times within a 12-second block, so the maker can follow the market closely and offer tighter quotes.</p>
<p>For an aggregator, those tighter prices are a reason to send orders to PropAMMs. The difficulty is that the price can change between simulating a trade and getting it included in a block. A venue that offered the best quote when the aggregator planned its route may no longer be the best place to execute it. As we explained in our <a href="../propamms-pushing-ethereum-to-the-next-level-of-finance/">introduction to the router</a>, that is why we requote on-chain.</p>
<p>When a swap executes, the router asks the whitelisted PropAMMs for quotes again and selects the best available one. The venue is chosen using prices at inclusion time, so an order can benefit if another maker now offers a better price.</p>
<p>This also helps protect against quote spoofing. A venue could advertise an attractive price to draw an aggregator's order, then worsen it before inclusion. Requoting makes that venue compete against the other PropAMMs again: if another maker now quotes better, that maker gets the trade. We covered this protection in the <a href="../lambdaclass-propamm-router-audited-version-now-live/">September audit update</a>.</p>
<p>The selected venue still has to deliver. The router checks the recipient's actual balance change against the user's minimum output. If the venue reverts or under-delivers, or no PropAMM can meet that minimum, it attempts a Uniswap V3 swap in the same transaction. The minimum applies there too. The router itself takes no fee.</p>
<p>The example below follows an order through those cases. With fresh prices in the block, a PropAMM can quote and fill it. If execution fails, Uniswap gets an attempt. Without fresh prices, the router may have to use Uniswap from the start.</p>
<figure class="pamm pamm-flow">
<style>
.pamm{
  --pv-surface:#1a1c1f; --pv-border:rgba(255,255,255,.09);
  --pv-ink:#f0efec; --pv-ink2:#c3c2b7; --pv-muted:#8f8d86;
  --pv-grid:rgba(255,255,255,.07); --pv-axis:rgba(255,255,255,.2);
  --pv-s1:#3987e5; --pv-s2:#d95926; --pv-s3:#199e70; --pv-s4:#c98500; --pv-s5:#d55181; --pv-s6:#008300; --pv-s7:#9085e9;
  --pv-neutral:#6f737a; --pv-tip:#0d0e10; --pv-wash:rgba(255,255,255,.06);
  --pv-good:#0ca30c; --pv-bad:#d03b3b;
  box-sizing:border-box; position:relative; margin-left:0; margin-right:0; padding:22px 22px 16px;
  background:var(--pv-surface); border:1px solid var(--pv-border); border-radius:12px;
  color:var(--pv-ink); font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;
  font-size:14px; line-height:1.45; font-weight:400; letter-spacing:0; text-align:left;
  -webkit-font-smoothing:antialiased;
}
html[data-theme="light"] .pamm{
  --pv-surface:#fcfcfb; --pv-border:rgba(11,11,11,.1);
  --pv-ink:#0b0b0b; --pv-ink2:#52514e; --pv-muted:#7a7873;
  --pv-grid:#e8e7e1; --pv-axis:#c3c2b7;
  --pv-s1:#2a78d6; --pv-s2:#eb6834; --pv-s3:#1baf7a; --pv-s4:#eda100; --pv-s5:#e87ba4; --pv-s6:#008300; --pv-s7:#6250d6;
  --pv-neutral:#a3a19b; --pv-tip:#ffffff; --pv-wash:rgba(11,11,11,.05);
}
.pamm *, .pamm *::before, .pamm *::after{box-sizing:border-box}
.pamm .pamm-title{margin:0; font-size:17px; line-height:1.3; font-weight:600; color:var(--pv-ink)}
.pamm .pamm-sub{margin:4px 0 0; font-size:13.5px; line-height:1.45; color:var(--pv-ink2)}
.pamm .pamm-head{display:flex; flex-wrap:wrap; gap:10px 16px; align-items:flex-start; justify-content:space-between; margin-bottom:14px}
.pamm .pamm-head > div:first-child{flex:1 1 300px; min-width:0}
.pamm .pamm-seg{display:inline-flex; flex-wrap:wrap; padding:2px; border-radius:8px; background:var(--pv-wash); flex:0 0 auto}
.pamm .pamm-seg button{appearance:none; -webkit-appearance:none; margin:0; padding:5px 11px; border:0; border-radius:6px;
  background:transparent; color:var(--pv-ink2); font:inherit; font-size:12.5px; line-height:1.3; font-weight:500; cursor:pointer}
.pamm .pamm-seg button:hover{color:var(--pv-ink)}
.pamm .pamm-seg button[aria-pressed="true"]{background:var(--pv-ink); color:var(--pv-surface)}
.pamm button:focus-visible, .pamm .pamm-plot:focus-visible, .pamm summary:focus-visible{outline:2px solid var(--pv-s1); outline-offset:2px}
.pamm .pamm-plot{position:relative; width:100%; outline:none; touch-action:pan-y}
.pamm .pamm-plot svg{display:block; width:100%; height:auto; overflow:visible; max-width:none}
.pamm svg text{font-family:inherit; font-size:11.5px; fill:var(--pv-muted); font-variant-numeric:tabular-nums}
.pamm svg text.pamm-lab{fill:var(--pv-ink2); font-size:12px}
.pamm svg text.pamm-lab-strong{fill:var(--pv-ink); font-size:12px; font-weight:600}
.pamm svg .pamm-grid{stroke:var(--pv-grid); stroke-width:1; shape-rendering:crispEdges}
.pamm svg .pamm-axis{stroke:var(--pv-axis); stroke-width:1; shape-rendering:crispEdges}
.pamm svg .pamm-cross{stroke:var(--pv-axis); stroke-width:1; shape-rendering:crispEdges; pointer-events:none}
.pamm .pamm-legend{display:flex; flex-wrap:wrap; gap:6px 16px; margin:0 0 10px; padding:0; list-style:none; font-size:12.5px; color:var(--pv-ink2)}
.pamm .pamm-legend span{display:inline-flex; align-items:center; gap:6px; white-space:nowrap}
.pamm .pamm-legend i{display:inline-block; width:10px; height:10px; border-radius:2px; flex:0 0 auto}
.pamm .pamm-legend i.pamm-key-line{width:14px; height:2px; border-radius:1px}
.pamm .pamm-tip{position:absolute; z-index:5; top:0; left:0; min-width:150px; max-width:300px; padding:9px 11px; border-radius:8px;
  background:var(--pv-tip); border:1px solid var(--pv-border); box-shadow:0 6px 20px rgba(0,0,0,.35);
  font-size:12.5px; line-height:1.4; color:var(--pv-ink2); pointer-events:none; opacity:0; transition:opacity .08s linear}
.pamm .pamm-tip[data-on="1"]{opacity:1}
.pamm .pamm-tip-title{margin-bottom:5px; font-weight:600; color:var(--pv-ink)}
.pamm .pamm-tip-row{display:flex; align-items:center; gap:7px; justify-content:space-between}
.pamm .pamm-tip-row b{font-weight:600; color:var(--pv-ink); font-variant-numeric:tabular-nums; white-space:nowrap; margin-left:auto; padding-left:12px}
.pamm .pamm-tip-row i{display:inline-block; width:12px; height:2px; border-radius:1px; flex:0 0 auto}
.pamm .pamm-tip-row i.pamm-nokey{background:transparent}
.pamm .pamm-foot{margin:12px 0 0; padding:0; text-align:left; font-size:12px; line-height:1.45; color:var(--pv-muted)}
.pamm .pamm-foot a{color:var(--pv-ink2); text-decoration:underline}
.pamm details.pamm-data{margin-top:8px; font-size:12px; color:var(--pv-muted)}
.pamm details.pamm-data summary{display:inline-block; cursor:pointer; color:var(--pv-ink2); list-style:none; text-decoration:underline; text-underline-offset:2px}
.pamm details.pamm-data summary::-webkit-details-marker{display:none}
.pamm .pamm-table{margin-top:8px; max-height:260px; overflow:auto; border:1px solid var(--pv-border); border-radius:8px; font-variant-numeric:tabular-nums}
.pamm .pamm-tr{display:grid; grid-template-columns:var(--pamm-cols); gap:0 12px; padding:4px 10px; min-width:max-content}
.pamm .pamm-tr > span{white-space:nowrap; text-align:right; color:var(--pv-ink2)}
.pamm .pamm-tr > span:first-child{text-align:left}
.pamm .pamm-tr.pamm-th{position:sticky; top:0; background:var(--pv-surface); border-bottom:1px solid var(--pv-border)}
.pamm .pamm-tr.pamm-th > span{color:var(--pv-muted); font-weight:600; white-space:normal}
@media (max-width:520px){
  .pamm{padding:16px 14px 12px; border-radius:10px}
  .pamm .pamm-title{font-size:16px}
}
@media (prefers-reduced-motion:reduce){ .pamm *{transition:none !important; animation:none !important} }
.pamm-flow{--pv-warn:#fab219}
.pamm-flow .pamm-block{margin-bottom:14px; padding:10px 12px; border:1px dashed var(--pv-axis); border-radius:10px}
.pamm-flow .pamm-block-label{font-size:12.5px; color:var(--pv-ink2); margin-bottom:8px}
.pamm-flow .pamm-block-label b{font-weight:600; color:var(--pv-ink)}
.pamm-flow .pamm-txs{display:flex; flex-wrap:wrap; gap:6px; align-items:center; min-height:26px}
.pamm-flow .pamm-tx{padding:3px 8px; border-radius:6px; font-size:12px; line-height:1.4; white-space:nowrap; background:var(--pv-wash); color:var(--pv-ink2);
  opacity:0; transform:translateX(-6px); transition:opacity .25s ease-out, transform .25s ease-out}
.pamm-flow .pamm-tx[data-on="1"]{opacity:1; transform:none}
.pamm-flow .pamm-tx.pamm-tx-swap{background:var(--pv-ink); color:var(--pv-surface); font-weight:600}
.pamm-flow .pamm-tx.pamm-tx-none{background:transparent; border:1px dashed var(--pv-axis); color:var(--pv-muted)}
.pamm-flow .pamm-grid3{display:grid; grid-template-columns:minmax(0,.95fr) 22px minmax(0,1.25fr) 22px minmax(0,1.55fr); gap:8px; align-items:stretch}
.pamm-flow .pamm-box{padding:12px 14px; border:1px solid var(--pv-border); border-radius:10px; background:var(--pv-wash)}
.pamm-flow .pamm-box-h{margin-bottom:8px; font-size:11.5px; font-weight:600; letter-spacing:.06em; text-transform:uppercase; color:var(--pv-muted)}
.pamm-flow .pamm-big{font-size:17px; line-height:1.3; font-weight:600; color:var(--pv-ink)}
.pamm-flow .pamm-kv{margin-top:8px; font-size:12.5px; color:var(--pv-ink2)}
.pamm-flow .pamm-kv b{display:block; font-size:14px; font-weight:600; color:var(--pv-ink); font-variant-numeric:tabular-nums}
.pamm-flow .pamm-arrow{display:flex; align-items:center; justify-content:center; font-size:18px; color:var(--pv-muted)}
.pamm-flow .pamm-step{display:flex; gap:9px; align-items:flex-start; padding:5px 0; font-size:13px; line-height:1.35; color:var(--pv-muted); transition:color .2s}
.pamm-flow .pamm-step i{flex:0 0 auto; display:inline-flex; align-items:center; justify-content:center; width:19px; height:19px; border-radius:50%;
  border:1px solid var(--pv-axis); font-style:normal; font-size:11px; font-weight:600; transition:background .2s, color .2s, border-color .2s}
.pamm-flow .pamm-step[data-on="1"]{color:var(--pv-ink)}
.pamm-flow .pamm-step[data-on="1"] i{background:var(--pv-s1); border-color:var(--pv-s1); color:#fff}
.pamm-flow .pamm-step[data-done="1"]{color:var(--pv-ink2)}
.pamm-flow .pamm-step[data-done="1"] i{background:var(--pv-wash); color:var(--pv-ink2)}
.pamm-flow .pamm-vrow{display:flex; align-items:center; gap:8px; padding:6px 8px; margin:0 -8px; border-radius:7px; border:1px solid transparent;
  font-size:13px; line-height:1.3; color:var(--pv-ink2); transition:background .2s, border-color .2s, color .2s}
.pamm-flow .pamm-vname{flex:0 0 auto; white-space:nowrap}
.pamm-flow .pamm-vtag{flex:1 1 auto; min-width:0; text-align:right; font-size:11.5px; font-weight:600; white-space:nowrap}
.pamm-flow .pamm-vrow[data-state="none"] .pamm-vval{display:none}
.pamm-flow .pamm-vrow[data-state="none"] .pamm-vtag, .pamm-flow .pamm-vrow[data-state="idle"] .pamm-vtag{font-weight:500; color:var(--pv-muted)}
.pamm-flow .pamm-vval{flex:0 0 auto; min-width:66px; text-align:right; font-variant-numeric:tabular-nums; color:var(--pv-muted)}
.pamm-flow .pamm-vrow[data-state="quoting"]{background:var(--pv-wash)}
.pamm-flow .pamm-vrow[data-state="quoted"] .pamm-vval{color:var(--pv-ink)}
.pamm-flow .pamm-vrow[data-state="best"], .pamm-flow .pamm-vrow[data-state="exec"]{border-color:var(--pv-s1); color:var(--pv-ink)}
.pamm-flow .pamm-vrow[data-state="best"] .pamm-vval, .pamm-flow .pamm-vrow[data-state="exec"] .pamm-vval{color:var(--pv-ink)}
.pamm-flow .pamm-vrow[data-state="exec"]{animation:pamm-pulse .7s ease-in-out infinite alternate}
.pamm-flow .pamm-vrow[data-state="filled"]{border-color:var(--pv-good); background:rgba(12,163,12,.12); color:var(--pv-ink)}
.pamm-flow .pamm-vrow[data-state="filled"] .pamm-vval{color:var(--pv-ink)}
.pamm-flow .pamm-vrow[data-state="filled"] .pamm-vtag{color:var(--pv-good)}
.pamm-flow .pamm-vrow[data-state="failed"]{border-color:var(--pv-bad); color:var(--pv-ink2)}
.pamm-flow .pamm-vrow[data-state="failed"] .pamm-vtag{color:var(--pv-bad)}
.pamm-flow .pamm-vrow[data-state="failed"] .pamm-vval{text-decoration:line-through}
.pamm-flow .pamm-uni{margin-top:6px; padding-top:9px; border-top:1px solid var(--pv-border); border-radius:0 0 7px 7px}
@keyframes pamm-pulse{from{background:transparent} to{background:rgba(57,135,229,.2)}}
.pamm-flow .pamm-result{display:flex; gap:10px; align-items:flex-start; min-height:44px; margin-top:14px; padding:10px 12px; border-radius:10px; background:var(--pv-wash);
  font-size:13.5px; line-height:1.45; color:var(--pv-ink2)}
.pamm-flow .pamm-result b{color:var(--pv-ink); font-weight:600}
.pamm-flow .pamm-result i{flex:0 0 auto; width:20px; height:20px; border-radius:50%; font-style:normal; font-size:12px; font-weight:700; line-height:20px; text-align:center; color:#0b0b0b}
.pamm-flow .pamm-result[data-kind="ok"] i{background:var(--pv-good); color:#fff}
.pamm-flow .pamm-result[data-kind="fallback"] i{background:var(--pv-warn)}
.pamm-flow .pamm-result[data-kind="wait"] i{background:var(--pv-axis); color:var(--pv-ink)}
@media (max-width:640px){
  .pamm-flow .pamm-grid3{grid-template-columns:minmax(0,1fr)}
  .pamm-flow .pamm-arrow{transform:rotate(90deg); height:14px}
}
</style>
<div class="pamm-head">
<div>
<div class="pamm-title" role="heading" aria-level="3">One swap, three ways it can go</div>
<p class="pamm-sub">Pick a case and watch what the router does when the swap is included in a block.</p>
</div>
<div data-slot="controls"></div>
</div>
<div class="pamm-block">
<div class="pamm-block-label">The block, in order. <b data-el="builder"></b></div>
<div class="pamm-txs" data-el="txs"></div>
</div>
<div class="pamm-grid3">
<div class="pamm-box">
<div class="pamm-box-h">The swap</div>
<div class="pamm-big">10 WETH → USDC</div>
<div class="pamm-kv">Minimum out<b>24,900.00 USDC</b></div>
</div>
<div class="pamm-arrow" aria-hidden="true">→</div>
<div class="pamm-box">
<div class="pamm-box-h">PropAMM Router</div>
<div role="list" data-el="steps">
<div class="pamm-step" role="listitem"><i>1</i><span>Requote every venue on-chain</span></div>
<div class="pamm-step" role="listitem"><i>2</i><span>Pick the best quote</span></div>
<div class="pamm-step" role="listitem"><i>3</i><span>Execute and check the minimum against what was received</span></div>
<div class="pamm-step" role="listitem"><i>4</i><span>If the venue cannot fill, go to Uniswap V3</span></div>
</div>
</div>
<div class="pamm-arrow" aria-hidden="true">→</div>
<div class="pamm-box">
<div class="pamm-box-h">Venues</div>
<div data-el="rows"></div>
</div>
</div>
<div class="pamm-result" data-el="result" data-kind="wait" role="status" aria-live="polite"></div>
<figcaption class="pamm-foot">Illustrative prices and venue names. The sequence is the one <code>swapV1</code> runs on-chain: requote, pick, execute, and fall back to Uniswap V3 in the same transaction if the chosen venue reverts or under-delivers.</figcaption>
<script>
(function () {
  const root = document.currentScript.closest('.pamm');
  const D = {};
// Helpers compartidos. build.py los incrusta dentro del IIFE de cada tarjeta,
// así que nada de esto queda en el scope global de la página.
// El blog carga MathJax en todas las páginas, con `$…$` como fórmula: un párrafo con dos
// montos en dólares se vuelve una fórmula en cursiva. Cualquiera de las tarjetas marca el
// cuerpo del post para que MathJax no lo procese. Llega a tiempo porque MathJax espera al
// evento load de la página, y las tarjetas corren mientras se lee el HTML.
(root.closest('.gh-content') || root.parentElement)?.classList.add('tex2jax_ignore');
const NS = 'http://www.w3.org/2000/svg';
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
// Sin animaciones si el lector las desactivó (o si la vista previa lo pide para las capturas).
const STILL = window.PAMM_STILL === true || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
function mk(ns, tag, attrs, kids) {
  const e = ns ? document.createElementNS(ns, tag) : document.createElement(tag);
  for (const k in attrs || {}) {
    const v = attrs[k];
    if (v == null) continue;
    if (k === 'text') e.textContent = v;            // los nombres son datos: siempre textContent
    else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v);
  }
  (kids || []).forEach(c => { if (c != null) e.append(c); });
  return e;
}
const h = (tag, attrs, ...kids) => mk(null, tag, attrs, kids.flat());
const s = (tag, attrs, ...kids) => mk(NS, tag, attrs, kids.flat());
const fmt = {
  int: v => Math.round(v).toLocaleString('en-US'),
  usd(v) {                                           // compacto: $21.8M, $1.01B, $950K
    const a = Math.abs(v);
    if (a >= 1e9) return '$' + (v / 1e9).toFixed(a >= 1e10 ? 1 : 2) + 'B';
    if (a >= 1e6) return '$' + (v / 1e6).toFixed(a >= 1e8 ? 0 : 1) + 'M';
    if (a >= 1e3) return '$' + (v / 1e3).toFixed(a >= 1e5 ? 0 : 1) + 'K';
    return '$' + v.toFixed(0);
  },
  usdFull: v => '$' + Math.round(v).toLocaleString('en-US'),
  axis(v) {                                          // ticks del eje: $0, $250M, $1B, $5K
    if (v === 0) return '$0';
    if (v >= 1e9) return '$' + +(v / 1e9).toFixed(2) + 'B';
    if (v >= 1e6) return '$' + +(v / 1e6).toFixed(1) + 'M';
    if (v >= 1e3) return '$' + +(v / 1e3).toFixed(1) + 'K';
    return '$' + v;
  },
  pct: (v, d) => v.toFixed(d == null ? 1 : d) + '%',
  date(iso) { const p = iso.split('-'); return MONTHS[+p[1] - 1] + ' ' + (+p[2]); },
  dateLong(iso) { const p = iso.split('-'); return MONTHS[+p[1] - 1] + ' ' + (+p[2]) + ', ' + p[0]; },
};
// Ticks «lindos» de 0 a max: devuelve {step, max, ticks}.
function niceTicks(max, n) {
  const raw = max / (n || 4), mag = Math.pow(10, Math.floor(Math.log10(raw))), r = raw / mag;
  const step = (r <= 1 ? 1 : r <= 2 ? 2 : r <= 2.5 ? 2.5 : r <= 5 ? 5 : 10) * mag;
  const top = Math.ceil(max / step - 1e-9) * step, ticks = [];
  for (let v = 0; v <= top + step / 2; v += step) ticks.push(v);
  return { step, max: top, ticks };
}
// Índices donde arranca cada mes en una lista de fechas ISO (para el eje X).
const monthStarts = dates => dates.map((d, i) => (d.slice(8) === '01' ? i : -1)).filter(i => i >= 0);
// Tooltip único por tarjeta. rows: [{key: color|null, label, value}]
function makeTip(root) {
  const el = h('div', { class: 'pamm-tip', role: 'status', 'aria-live': 'polite' });
  root.append(el);
  return {
    show(x, y, title, rows) {
      el.replaceChildren(h('div', { class: 'pamm-tip-title', text: title }), ...rows.map(r => {
        const key = h('i', { class: r.key ? '' : 'pamm-nokey' });
        if (r.key) key.style.background = r.key;
        return h('div', { class: 'pamm-tip-row' }, key, h('span', { text: r.label }), h('b', { text: r.value }));
      }));
      el.dataset.on = '1';
      const W = root.clientWidth, w = el.offsetWidth, hh = el.offsetHeight;
      let left = x + 14; if (left + w > W - 4) left = x - w - 14; if (left < 4) left = 4;
      let top = y - hh - 12; if (top < 4) top = y + 16;
      el.style.transform = 'translate(' + Math.round(left) + 'px,' + Math.round(top) + 'px)';
    },
    hide() { el.dataset.on = '0'; },
  };
}
// Control segmentado: opts = [[valor, etiqueta], ...]
function segmented(label, opts, current, onChange) {
  const box = h('div', { class: 'pamm-seg', role: 'group', 'aria-label': label });
  opts.forEach(([val, text]) => {
    box.append(h('button', {
      type: 'button', text, 'aria-pressed': String(val === current),
      onclick() {
        box.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === this)));
        onChange(val);
      },
    }));
  });
  return box;
}
function legend(items, line) {                       // items: [[color, etiqueta], ...]
  return h('div', { class: 'pamm-legend' }, items.map(([color, text]) => {
    const key = h('i', { class: line ? 'pamm-key-line' : '' });
    key.style.background = color;
    return h('span', {}, key, document.createTextNode(text));
  }));
}
// Vista de tabla: el gemelo accesible de cada gráfico. Sin <table>, porque el
// tema del blog le pone estilos pesados a las tablas dentro del post.
function dataTable(cols, rows) {
  // Con muchas columnas, anchos fijos (y scroll horizontal): así encabezado y filas quedan alineados.
  const grid = cols.length > 5 ? '104px repeat(' + (cols.length - 1) + ', 108px)'
    : 'minmax(90px,1.2fr) ' + cols.slice(1).map(() => 'minmax(70px,1fr)').join(' ');
  const row = (cells, head) => {
    const r = h('div', { class: 'pamm-tr' + (head ? ' pamm-th' : ''), role: 'row' },
      cells.map(c => h('span', { role: head ? 'columnheader' : 'cell', text: String(c) })));
    r.style.setProperty('--pamm-cols', grid);
    return r;
  };
  return h('details', { class: 'pamm-data' },
    h('summary', { text: 'View the data as a table' }),
    h('div', { class: 'pamm-table', role: 'table', tabindex: '0' }, row(cols, true), rows.map(r => row(r))));
}
// Lectura con mouse, con el dedo (tap o arrastre) y con foco de teclado.
// onPoint recibe la posición dentro del gráfico. Con el dedo no hay «leave» al
// levantarlo: el tooltip queda hasta que se toca fuera del gráfico.
function bindHover(plot, onPoint, onLeave) {
  const at = e => { const b = plot.getBoundingClientRect(); onPoint(e.clientX - b.left, e.clientY - b.top); };
  plot.onpointerdown = at;
  plot.onpointermove = at;
  plot.onpointerleave = e => { if (e.pointerType !== 'touch') onLeave(); };
  plot.onblur = onLeave;
  plot._leave = onLeave;
  if (!plot.dataset.bound) {                         // una sola vez, aunque el gráfico se redibuje
    plot.dataset.bound = '1';
    document.addEventListener('pointerdown', e => { if (!plot.contains(e.target) && plot._leave) plot._leave(); });
  }
}
// Redibuja cuando cambia el ancho del contenedor.
function onWidth(el, fn) {
  let last = -1, raf = 0;
  const run = () => { const w = Math.round(el.clientWidth); if (w && w !== last) { last = w; fn(w); } };
  if (window.ResizeObserver) new ResizeObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(run); }).observe(el);
  else window.addEventListener('resize', run);
  run();
}
function onceVisible(el, fn) {
  if (!window.IntersectionObserver) return fn();
  const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); fn(); } }, { threshold: 0.35 });
  io.observe(el);
}
  const $ = name => root.querySelector('[data-el="' + name + '"]');
  const NAMES = ['PropAMM A', 'PropAMM B', 'PropAMM C', 'PropAMM D', 'PropAMM E'];
  const QUOTES = [24981.20, 24996.75, null, 24990.10, 24968.40];     // C no cotiza este par
  const BEST = 1, UNI = 24931.40, MIN = 24900;
  const num = v => v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const CASES = {
    fill: { label: 'A PropAMM fills', updates: true, fail: false },
    fail: { label: 'The best venue fails', updates: true, fail: true },
    stale: { label: 'No price updates', updates: false, fail: false },
  };
  // filas de venues (una sola vez)
  const rows = NAMES.concat(['Uniswap V3']).map((name, i) => {
    const r = h('div', { class: 'pamm-vrow' + (i === NAMES.length ? ' pamm-uni' : ''), 'data-state': 'idle' },
      h('span', { class: 'pamm-vname', text: name }), h('span', { class: 'pamm-vtag' }), h('span', { class: 'pamm-vval', text: '—' }));
    $('rows').append(r);
    return r;
  });
  const uni = rows[NAMES.length];
  const steps = [...$('steps').children];
  const set = (row, state, tag, val) => {
    row.dataset.state = state;
    row.children[1].textContent = tag || '';
    if (val != null) row.children[2].textContent = val;
  };
  const step = n => steps.forEach((el, i) => { el.dataset.on = String(+(i + 1 === n)); el.dataset.done = String(+(i + 1 < n || n === 0)); });
  const result = (kind, icon, parts) => {
    const el = $('result');
    el.dataset.kind = kind;
    el.replaceChildren(h('i', { text: icon, 'aria-hidden': 'true' }),
      h('span', {}, parts.map(p => (typeof p === 'string' ? document.createTextNode(p) : h('b', { text: p[0] })))));
  };
  let timers = [], instant = STILL;
  const at = (ms, fn) => { if (instant) fn(); else timers.push(setTimeout(fn, ms)); };
  function play(name) {
    const c = CASES[name];
    timers.forEach(clearTimeout); timers = [];
    rows.forEach(r => set(r, 'idle', r === uni ? 'fallback' : '', '—'));
    steps.forEach(el => { el.dataset.on = '0'; el.dataset.done = '0'; });
    result('wait', '…', ['Swap included. The router starts by asking every venue for a quote.']);
    // el bloque: primero los updates de precio de los makers, después el swap
    $('builder').textContent = c.updates
      ? 'This builder carries PropAMM price updates and places them before the swap.'
      : 'This builder does not carry PropAMM price updates.';
    const txs = c.updates
      ? NAMES.map(n => h('span', { class: 'pamm-tx', text: n.replace('PropAMM ', '') + ' price update' }))
      : [h('span', { class: 'pamm-tx pamm-tx-none', text: 'no price updates in this block' })];
    txs.push(h('span', { class: 'pamm-tx pamm-tx-swap', text: 'your swap' }));
    $('txs').replaceChildren(...txs);
    txs.forEach((el, i) => at(60 + i * 70, () => { el.dataset.on = '1'; }));
    at(550, () => step(1));
    NAMES.forEach((_, i) => {
      at(650 + i * 240, () => set(rows[i], 'quoting'));
      at(650 + i * 240 + 200, () => {
        if (!c.updates) set(rows[i], 'none', 'no fresh price', '—');
        else if (QUOTES[i] == null) set(rows[i], 'none', 'does not quote this pair', '—');
        else set(rows[i], 'quoted', '', num(QUOTES[i]));
      });
    });
    const t = 650 + NAMES.length * 240 + 350;
    if (c.updates) {
      at(t, () => { step(2); set(rows[BEST], 'best', 'best quote'); });
      at(t + 900, () => { step(3); set(rows[BEST], 'exec', 'executing'); });
      if (!c.fail) {
        at(t + 1900, () => {
          step(0); set(rows[BEST], 'filled', '✓ filled');
          result('ok', '✓', [['Filled by PropAMM B: ' + num(QUOTES[BEST]) + ' USDC'], ', ' + num(QUOTES[BEST] - MIN) + ' above the minimum. One call, the best of the venues that quoted, and Uniswap was never needed.']);
        });
      } else {
        at(t + 1900, () => { step(4); set(rows[BEST], 'failed', '✕ reverted'); set(uni, 'exec', 'executing'); });
        at(t + 2900, () => {
          step(0); set(uni, 'filled', '✓ filled', num(UNI));
          result('fallback', '↩', ['PropAMM B could not deliver at execution, so the router went to Uniswap V3 in the same transaction. ', ['Filled: ' + num(UNI) + ' USDC'], ', still above the minimum. The swap did not revert.']);
        });
      }
    } else {
      at(t, () => step(2));
      at(t + 700, () => { step(4); set(uni, 'exec', 'executing'); });
      at(t + 1700, () => {
        step(0); set(uni, 'filled', '✓ filled', num(UNI));
        result('fallback', '↩', ['No venue had a fresh price in this block, so there was nothing to pick. ', ['Uniswap V3 filled ' + num(UNI) + ' USDC'], ', above the minimum. This is what most fallbacks look like.']);
      });
    }
  }
  let current = 'fill';
  root.querySelector('[data-slot="controls"]').append(
    segmented('Case', Object.keys(CASES).map(k => [k, CASES[k].label]), current, k => { current = k; play(k); }));
  instant = true; play(current); instant = STILL;       // la página queda completa aunque nunca se anime
  if (!STILL) onceVisible(root, () => play(current));
})();
</script>
</figure>
<p>Integrators reach all of this through one contract, rather than maintaining a separate integration with every maker. We started with Bebop, FermiSwap and Kipseli on the whitelist. There are now eleven venues, and those makers have already used nineteen different contracts. Five have changed contracts at least once. We update the whitelist as those changes happen, while aggregators continue calling the same router address.</p>
<p>That maintenance became more consequential once substantial flow started arriving.</p>
<h2 id="the-august-increase-and-september-slowdown">The August increase and September slowdown</h2>
<p>Regular flow began in the week of June 29. Through July, only two makers were filling through the router, and FermiSwap accounted for 87% of the volume going to PropAMMs.</p>
<p>In August, the available liquidity expanded. Tempest and TaurusFi were listed on August 4, followed by Metric on August 17. Orders were getting larger too: the median rose from $354 in July to $947 in August, then to $2,332 in September. Weekly volume jumped from $16 million to $93 million in mid-August.</p>
<p>It had taken until August 21 to reach the first $100 million. The next $150 million took ten days. By September 18, the router had passed half a billion.</p>
<p>Metric was a major part of that growth. At its busiest, it filled $44 million in a week. As its activity declined through September, the effect showed up in the router's volume. It stopped filling on September 28 and returned on October 15 with a new contract, after seventeen days away.</p>
<p>Weekly volume fell from an early September peak of $102 million to $33 million in the week Metric left. The decline in Metric's fills accounts for 62% of that drop. Accumulating the next $250 million took 37 days, more than twice as long as the previous quarter-billion.</p>
<p>The router could keep checking every venue, but with less liquidity behind those quotes, it was handling less volume. Adding makers had helped orders get filled in August; losing a major source of liquidity had the corresponding effect in September.</p>
<figure class="pamm pamm-venues">
<style>
.pamm{
  --pv-surface:#1a1c1f; --pv-border:rgba(255,255,255,.09);
  --pv-ink:#f0efec; --pv-ink2:#c3c2b7; --pv-muted:#8f8d86;
  --pv-grid:rgba(255,255,255,.07); --pv-axis:rgba(255,255,255,.2);
  --pv-s1:#3987e5; --pv-s2:#d95926; --pv-s3:#199e70; --pv-s4:#c98500; --pv-s5:#d55181; --pv-s6:#008300; --pv-s7:#9085e9;
  --pv-neutral:#6f737a; --pv-tip:#0d0e10; --pv-wash:rgba(255,255,255,.06);
  --pv-good:#0ca30c; --pv-bad:#d03b3b;
  box-sizing:border-box; position:relative; margin-left:0; margin-right:0; padding:22px 22px 16px;
  background:var(--pv-surface); border:1px solid var(--pv-border); border-radius:12px;
  color:var(--pv-ink); font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;
  font-size:14px; line-height:1.45; font-weight:400; letter-spacing:0; text-align:left;
  -webkit-font-smoothing:antialiased;
}
html[data-theme="light"] .pamm{
  --pv-surface:#fcfcfb; --pv-border:rgba(11,11,11,.1);
  --pv-ink:#0b0b0b; --pv-ink2:#52514e; --pv-muted:#7a7873;
  --pv-grid:#e8e7e1; --pv-axis:#c3c2b7;
  --pv-s1:#2a78d6; --pv-s2:#eb6834; --pv-s3:#1baf7a; --pv-s4:#eda100; --pv-s5:#e87ba4; --pv-s6:#008300; --pv-s7:#6250d6;
  --pv-neutral:#a3a19b; --pv-tip:#ffffff; --pv-wash:rgba(11,11,11,.05);
}
.pamm *, .pamm *::before, .pamm *::after{box-sizing:border-box}
.pamm .pamm-title{margin:0; font-size:17px; line-height:1.3; font-weight:600; color:var(--pv-ink)}
.pamm .pamm-sub{margin:4px 0 0; font-size:13.5px; line-height:1.45; color:var(--pv-ink2)}
.pamm .pamm-head{display:flex; flex-wrap:wrap; gap:10px 16px; align-items:flex-start; justify-content:space-between; margin-bottom:14px}
.pamm .pamm-head > div:first-child{flex:1 1 300px; min-width:0}
.pamm .pamm-seg{display:inline-flex; flex-wrap:wrap; padding:2px; border-radius:8px; background:var(--pv-wash); flex:0 0 auto}
.pamm .pamm-seg button{appearance:none; -webkit-appearance:none; margin:0; padding:5px 11px; border:0; border-radius:6px;
  background:transparent; color:var(--pv-ink2); font:inherit; font-size:12.5px; line-height:1.3; font-weight:500; cursor:pointer}
.pamm .pamm-seg button:hover{color:var(--pv-ink)}
.pamm .pamm-seg button[aria-pressed="true"]{background:var(--pv-ink); color:var(--pv-surface)}
.pamm button:focus-visible, .pamm .pamm-plot:focus-visible, .pamm summary:focus-visible{outline:2px solid var(--pv-s1); outline-offset:2px}
.pamm .pamm-plot{position:relative; width:100%; outline:none; touch-action:pan-y}
.pamm .pamm-plot svg{display:block; width:100%; height:auto; overflow:visible; max-width:none}
.pamm svg text{font-family:inherit; font-size:11.5px; fill:var(--pv-muted); font-variant-numeric:tabular-nums}
.pamm svg text.pamm-lab{fill:var(--pv-ink2); font-size:12px}
.pamm svg text.pamm-lab-strong{fill:var(--pv-ink); font-size:12px; font-weight:600}
.pamm svg .pamm-grid{stroke:var(--pv-grid); stroke-width:1; shape-rendering:crispEdges}
.pamm svg .pamm-axis{stroke:var(--pv-axis); stroke-width:1; shape-rendering:crispEdges}
.pamm svg .pamm-cross{stroke:var(--pv-axis); stroke-width:1; shape-rendering:crispEdges; pointer-events:none}
.pamm .pamm-legend{display:flex; flex-wrap:wrap; gap:6px 16px; margin:0 0 10px; padding:0; list-style:none; font-size:12.5px; color:var(--pv-ink2)}
.pamm .pamm-legend span{display:inline-flex; align-items:center; gap:6px; white-space:nowrap}
.pamm .pamm-legend i{display:inline-block; width:10px; height:10px; border-radius:2px; flex:0 0 auto}
.pamm .pamm-legend i.pamm-key-line{width:14px; height:2px; border-radius:1px}
.pamm .pamm-tip{position:absolute; z-index:5; top:0; left:0; min-width:150px; max-width:300px; padding:9px 11px; border-radius:8px;
  background:var(--pv-tip); border:1px solid var(--pv-border); box-shadow:0 6px 20px rgba(0,0,0,.35);
  font-size:12.5px; line-height:1.4; color:var(--pv-ink2); pointer-events:none; opacity:0; transition:opacity .08s linear}
.pamm .pamm-tip[data-on="1"]{opacity:1}
.pamm .pamm-tip-title{margin-bottom:5px; font-weight:600; color:var(--pv-ink)}
.pamm .pamm-tip-row{display:flex; align-items:center; gap:7px; justify-content:space-between}
.pamm .pamm-tip-row b{font-weight:600; color:var(--pv-ink); font-variant-numeric:tabular-nums; white-space:nowrap; margin-left:auto; padding-left:12px}
.pamm .pamm-tip-row i{display:inline-block; width:12px; height:2px; border-radius:1px; flex:0 0 auto}
.pamm .pamm-tip-row i.pamm-nokey{background:transparent}
.pamm .pamm-foot{margin:12px 0 0; padding:0; text-align:left; font-size:12px; line-height:1.45; color:var(--pv-muted)}
.pamm .pamm-foot a{color:var(--pv-ink2); text-decoration:underline}
.pamm details.pamm-data{margin-top:8px; font-size:12px; color:var(--pv-muted)}
.pamm details.pamm-data summary{display:inline-block; cursor:pointer; color:var(--pv-ink2); list-style:none; text-decoration:underline; text-underline-offset:2px}
.pamm details.pamm-data summary::-webkit-details-marker{display:none}
.pamm .pamm-table{margin-top:8px; max-height:260px; overflow:auto; border:1px solid var(--pv-border); border-radius:8px; font-variant-numeric:tabular-nums}
.pamm .pamm-tr{display:grid; grid-template-columns:var(--pamm-cols); gap:0 12px; padding:4px 10px; min-width:max-content}
.pamm .pamm-tr > span{white-space:nowrap; text-align:right; color:var(--pv-ink2)}
.pamm .pamm-tr > span:first-child{text-align:left}
.pamm .pamm-tr.pamm-th{position:sticky; top:0; background:var(--pv-surface); border-bottom:1px solid var(--pv-border)}
.pamm .pamm-tr.pamm-th > span{color:var(--pv-muted); font-weight:600; white-space:normal}
@media (max-width:520px){
  .pamm{padding:16px 14px 12px; border-radius:10px}
  .pamm .pamm-title{font-size:16px}
}
@media (prefers-reduced-motion:reduce){ .pamm *{transition:none !important; animation:none !important} }
.pamm-venues .pamm-col{cursor:default}
</style>
<div class="pamm-head">
<div>
<div class="pamm-title" role="heading" aria-level="3">Who filled it, week by week</div>
<p class="pamm-sub">Weekly volume through the router by the venue that filled it, from launch week to Nov 9–15.</p>
</div>
<div data-slot="controls"></div>
</div>
<div data-slot="legend"></div>
<div class="pamm-plot" tabindex="0" role="img" aria-label="Stacked weekly volume through the PropAMM Router by venue. Volume rises sharply in mid-August, falls in October and reaches a record in the week of Nov 9–15."></div>
<figcaption class="pamm-foot">Weeks run Monday to Sunday, UTC. The five largest venues by total volume are shown on their own, and so is El Zorro, the venue built by Zonda Markets based on our PropAMM Factory; the gray segment is volume that fell back to Uniswap V3.</figcaption>
<script>
(function () {
  const root = document.currentScript.closest('.pamm');
  const D = {"weeks":["2026-06-29","2026-07-06","2026-07-13","2026-07-20","2026-07-27","2026-08-03","2026-08-10","2026-08-17","2026-08-24","2026-08-31","2026-09-07","2026-09-14","2026-09-21","2026-09-28","2026-10-05","2026-10-12","2026-10-19","2026-10-26","2026-11-02","2026-11-09"],"series":["FermiSwap","Metric","Tempest","Kipseli","TaurusFi","El Zorro","5 other PropAMMs","Uniswap V3 (fallback)"],"rows":[[992359,0,0,267520,0,0,0,1887790],[3534764,0,0,280979,0,0,0,2795490],[2252668,0,0,568470,0,0,0,3922068],[3542876,0,0,682901,0,0,0,3389553],[4873006,0,0,561325,0,0,0,2756550],[5699466,0,1359491,715131,844,0,0,1356908],[9030701,0,4438023,280131,506,0,57440,2234749],[47609343,25323673,9369127,2885009,0,0,399439,7794052],[41482407,31745063,9343085,1016705,0,0,97893,7506897],[34664466,43787588,5451384,1155411,22967,0,151412,16415691],[28452628,41820434,4104260,2073268,60230,25127,1246895,13987422],[40303346,29556178,1862825,1326870,10939,77491,125217,10732997],[45761394,14789879,2650832,1524933,0,526328,0,3261124],[26379168,1337319,777257,959721,0,844544,486039,2126540],[37651884,0,1384293,1022772,19954,383279,1207417,2924416],[24689598,4179427,2752134,1198420,42125,132119,1906775,3581529],[27351539,9585640,2379475,1091294,226369,34517,2446655,4091505],[19824905,14265353,2141939,1422600,4041668,39464,3434626,3706885],[33235605,26884406,2355055,3020444,6736853,71261,5101881,5177488],[21092069,54249787,3274397,8218857,8362149,156663,13283190,8547936]]};
// Helpers compartidos. build.py los incrusta dentro del IIFE de cada tarjeta,
// así que nada de esto queda en el scope global de la página.
// El blog carga MathJax en todas las páginas, con `$…$` como fórmula: un párrafo con dos
// montos en dólares se vuelve una fórmula en cursiva. Cualquiera de las tarjetas marca el
// cuerpo del post para que MathJax no lo procese. Llega a tiempo porque MathJax espera al
// evento load de la página, y las tarjetas corren mientras se lee el HTML.
(root.closest('.gh-content') || root.parentElement)?.classList.add('tex2jax_ignore');
const NS = 'http://www.w3.org/2000/svg';
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
// Sin animaciones si el lector las desactivó (o si la vista previa lo pide para las capturas).
const STILL = window.PAMM_STILL === true || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
function mk(ns, tag, attrs, kids) {
  const e = ns ? document.createElementNS(ns, tag) : document.createElement(tag);
  for (const k in attrs || {}) {
    const v = attrs[k];
    if (v == null) continue;
    if (k === 'text') e.textContent = v;            // los nombres son datos: siempre textContent
    else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v);
  }
  (kids || []).forEach(c => { if (c != null) e.append(c); });
  return e;
}
const h = (tag, attrs, ...kids) => mk(null, tag, attrs, kids.flat());
const s = (tag, attrs, ...kids) => mk(NS, tag, attrs, kids.flat());
const fmt = {
  int: v => Math.round(v).toLocaleString('en-US'),
  usd(v) {                                           // compacto: $21.8M, $1.01B, $950K
    const a = Math.abs(v);
    if (a >= 1e9) return '$' + (v / 1e9).toFixed(a >= 1e10 ? 1 : 2) + 'B';
    if (a >= 1e6) return '$' + (v / 1e6).toFixed(a >= 1e8 ? 0 : 1) + 'M';
    if (a >= 1e3) return '$' + (v / 1e3).toFixed(a >= 1e5 ? 0 : 1) + 'K';
    return '$' + v.toFixed(0);
  },
  usdFull: v => '$' + Math.round(v).toLocaleString('en-US'),
  axis(v) {                                          // ticks del eje: $0, $250M, $1B, $5K
    if (v === 0) return '$0';
    if (v >= 1e9) return '$' + +(v / 1e9).toFixed(2) + 'B';
    if (v >= 1e6) return '$' + +(v / 1e6).toFixed(1) + 'M';
    if (v >= 1e3) return '$' + +(v / 1e3).toFixed(1) + 'K';
    return '$' + v;
  },
  pct: (v, d) => v.toFixed(d == null ? 1 : d) + '%',
  date(iso) { const p = iso.split('-'); return MONTHS[+p[1] - 1] + ' ' + (+p[2]); },
  dateLong(iso) { const p = iso.split('-'); return MONTHS[+p[1] - 1] + ' ' + (+p[2]) + ', ' + p[0]; },
};
// Ticks «lindos» de 0 a max: devuelve {step, max, ticks}.
function niceTicks(max, n) {
  const raw = max / (n || 4), mag = Math.pow(10, Math.floor(Math.log10(raw))), r = raw / mag;
  const step = (r <= 1 ? 1 : r <= 2 ? 2 : r <= 2.5 ? 2.5 : r <= 5 ? 5 : 10) * mag;
  const top = Math.ceil(max / step - 1e-9) * step, ticks = [];
  for (let v = 0; v <= top + step / 2; v += step) ticks.push(v);
  return { step, max: top, ticks };
}
// Índices donde arranca cada mes en una lista de fechas ISO (para el eje X).
const monthStarts = dates => dates.map((d, i) => (d.slice(8) === '01' ? i : -1)).filter(i => i >= 0);
// Tooltip único por tarjeta. rows: [{key: color|null, label, value}]
function makeTip(root) {
  const el = h('div', { class: 'pamm-tip', role: 'status', 'aria-live': 'polite' });
  root.append(el);
  return {
    show(x, y, title, rows) {
      el.replaceChildren(h('div', { class: 'pamm-tip-title', text: title }), ...rows.map(r => {
        const key = h('i', { class: r.key ? '' : 'pamm-nokey' });
        if (r.key) key.style.background = r.key;
        return h('div', { class: 'pamm-tip-row' }, key, h('span', { text: r.label }), h('b', { text: r.value }));
      }));
      el.dataset.on = '1';
      const W = root.clientWidth, w = el.offsetWidth, hh = el.offsetHeight;
      let left = x + 14; if (left + w > W - 4) left = x - w - 14; if (left < 4) left = 4;
      let top = y - hh - 12; if (top < 4) top = y + 16;
      el.style.transform = 'translate(' + Math.round(left) + 'px,' + Math.round(top) + 'px)';
    },
    hide() { el.dataset.on = '0'; },
  };
}
// Control segmentado: opts = [[valor, etiqueta], ...]
function segmented(label, opts, current, onChange) {
  const box = h('div', { class: 'pamm-seg', role: 'group', 'aria-label': label });
  opts.forEach(([val, text]) => {
    box.append(h('button', {
      type: 'button', text, 'aria-pressed': String(val === current),
      onclick() {
        box.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === this)));
        onChange(val);
      },
    }));
  });
  return box;
}
function legend(items, line) {                       // items: [[color, etiqueta], ...]
  return h('div', { class: 'pamm-legend' }, items.map(([color, text]) => {
    const key = h('i', { class: line ? 'pamm-key-line' : '' });
    key.style.background = color;
    return h('span', {}, key, document.createTextNode(text));
  }));
}
// Vista de tabla: el gemelo accesible de cada gráfico. Sin <table>, porque el
// tema del blog le pone estilos pesados a las tablas dentro del post.
function dataTable(cols, rows) {
  // Con muchas columnas, anchos fijos (y scroll horizontal): así encabezado y filas quedan alineados.
  const grid = cols.length > 5 ? '104px repeat(' + (cols.length - 1) + ', 108px)'
    : 'minmax(90px,1.2fr) ' + cols.slice(1).map(() => 'minmax(70px,1fr)').join(' ');
  const row = (cells, head) => {
    const r = h('div', { class: 'pamm-tr' + (head ? ' pamm-th' : ''), role: 'row' },
      cells.map(c => h('span', { role: head ? 'columnheader' : 'cell', text: String(c) })));
    r.style.setProperty('--pamm-cols', grid);
    return r;
  };
  return h('details', { class: 'pamm-data' },
    h('summary', { text: 'View the data as a table' }),
    h('div', { class: 'pamm-table', role: 'table', tabindex: '0' }, row(cols, true), rows.map(r => row(r))));
}
// Lectura con mouse, con el dedo (tap o arrastre) y con foco de teclado.
// onPoint recibe la posición dentro del gráfico. Con el dedo no hay «leave» al
// levantarlo: el tooltip queda hasta que se toca fuera del gráfico.
function bindHover(plot, onPoint, onLeave) {
  const at = e => { const b = plot.getBoundingClientRect(); onPoint(e.clientX - b.left, e.clientY - b.top); };
  plot.onpointerdown = at;
  plot.onpointermove = at;
  plot.onpointerleave = e => { if (e.pointerType !== 'touch') onLeave(); };
  plot.onblur = onLeave;
  plot._leave = onLeave;
  if (!plot.dataset.bound) {                         // una sola vez, aunque el gráfico se redibuje
    plot.dataset.bound = '1';
    document.addEventListener('pointerdown', e => { if (!plot.contains(e.target) && plot._leave) plot._leave(); });
  }
}
// Redibuja cuando cambia el ancho del contenedor.
function onWidth(el, fn) {
  let last = -1, raf = 0;
  const run = () => { const w = Math.round(el.clientWidth); if (w && w !== last) { last = w; fn(w); } };
  if (window.ResizeObserver) new ResizeObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(run); }).observe(el);
  else window.addEventListener('resize', run);
  run();
}
function onceVisible(el, fn) {
  if (!window.IntersectionObserver) return fn();
  const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); fn(); } }, { threshold: 0.35 });
  io.observe(el);
}
  const HUES = ['var(--pv-s1)', 'var(--pv-s2)', 'var(--pv-s3)', 'var(--pv-s4)', 'var(--pv-s5)', 'var(--pv-s6)', 'var(--pv-s7)'];
  const COLORS = D.series.map((_, i) => (i === D.series.length - 1 ? 'var(--pv-neutral)' : HUES[i]));   // la última es el fallback
  const plot = root.querySelector('.pamm-plot');
  const tip = makeTip(plot);
  const n = D.weeks.length, totals = D.rows.map(r => r.reduce((a, v) => a + v, 0));
  const weekLabel = iso => {
    const a = new Date(iso + 'T00:00:00Z'), b = new Date(a.getTime() + 6 * 864e5);
    const f = d => MONTHS[d.getUTCMonth()] + ' ' + d.getUTCDate();
    return 'Week of ' + f(a) + ' – ' + (a.getUTCMonth() === b.getUTCMonth() ? b.getUTCDate() : f(b));
  };
  let mode = 'usd', idx = -1, lastW = 0;
  root.querySelector('[data-slot="controls"]').append(
    segmented('Scale', [['usd', 'Volume'], ['share', 'Share']], mode, v => { mode = v; idx = -1; tip.hide(); render(lastW); }));
  root.querySelector('[data-slot="legend"]').append(legend(D.series.map((name, i) => [COLORS[i], name])));
  function render(W) {
    lastW = W;
    const small = W < 460, H = small ? 250 : 320;
    const m = { l: 44, r: 6, t: 10, b: 26 }, iw = W - m.l - m.r, ih = H - m.t - m.b;
    const band = iw / n, bw = Math.min(24, Math.max(4, band - (small ? 3 : 8)));
    const nt = mode === 'usd' ? niceTicks(Math.max(...totals), 5) : { max: 100, ticks: [0, 25, 50, 75, 100] };
    const y = v => m.t + ih - (v / nt.max) * ih;
    const cx = i => m.l + band * (i + 0.5);
    const svg = s('svg', { viewBox: '0 0 ' + W + ' ' + H, width: W, height: H, 'aria-hidden': 'true' });
    nt.ticks.forEach(v => {
      svg.append(s('line', { class: v === 0 ? 'pamm-axis' : 'pamm-grid', x1: m.l, x2: W - m.r, y1: y(v), y2: y(v) }));
      svg.append(s('text', { x: m.l - 8, y: y(v) + 4, 'text-anchor': 'end', text: mode === 'usd' ? fmt.axis(v) : v + '%' }));
    });
    D.weeks.forEach((w, i) => {                       // etiqueta en la primera semana de cada mes
      if (i > 0 && w.slice(5, 7) === D.weeks[i - 1].slice(5, 7)) return;
      if (i + 1 < n && D.weeks[i + 1].slice(5, 7) !== w.slice(5, 7)) return;   // mes con una sola semana: se pisaría con el siguiente
      svg.append(s('text', { x: cx(i) - bw / 2, y: H - 6, text: MONTHS[+w.slice(5, 7) - 1] }));
    });
    const hi = s('rect', { y: m.t, width: band, height: ih, fill: 'var(--pv-wash)', visibility: 'hidden', 'pointer-events': 'none' });
    svg.append(hi);
    D.rows.forEach((row, i) => {
      const tot = totals[i] || 1;
      let acc = 0;
      const top = row.reduce((a, v, k) => (v > 0 ? k : a), -1);    // el segmento de arriba lleva la punta redondeada
      row.forEach((v, k) => {
        if (v <= 0) return;
        const val = mode === 'usd' ? v : (100 * v) / tot;
        const y1 = y(acc + val), y0 = y(acc);
        acc += val;
        const hgt = y0 - y1, gap = hgt > 3 && k !== top ? 2 : 0;   // 2px del color de fondo entre segmentos
        const x0 = cx(i) - bw / 2, yy = y1 + gap, hh = Math.max(0.5, hgt - gap);
        const r = k === top ? Math.min(4, bw / 2, hh) : 0;
        svg.append(s('path', { fill: COLORS[k],
          d: 'M' + x0 + ',' + (yy + hh) + 'V' + (yy + r) + 'Q' + x0 + ',' + yy + ' ' + (x0 + r) + ',' + yy + 'H' + (x0 + bw - r) +
             'Q' + (x0 + bw) + ',' + yy + ' ' + (x0 + bw) + ',' + (yy + r) + 'V' + (yy + hh) + 'Z' }));
      });
    });
    plot.querySelector('svg') ? plot.replaceChild(svg, plot.querySelector('svg')) : plot.prepend(svg);
    function focusWeek(i) {
      idx = Math.max(0, Math.min(n - 1, i));
      hi.setAttribute('x', m.l + band * idx); hi.setAttribute('visibility', 'visible');
      const row = D.rows[idx], tot = totals[idx] || 1;
      const rows = row.map((v, k) => ({ key: COLORS[k], label: D.series[k], value: mode === 'usd' ? fmt.usd(v) : fmt.pct((100 * v) / tot) }))
        .filter((r, k) => row[k] > 0).reverse();
      rows.push({ label: 'Total', value: fmt.usd(tot) });
      tip.show(cx(idx), y(mode === 'usd' ? tot : 100) + 30, weekLabel(D.weeks[idx]), rows);
    }
    const leave = () => { idx = -1; hi.setAttribute('visibility', 'hidden'); tip.hide(); };
    bindHover(plot, px => {
      if (px < m.l || px > m.l + iw) return leave();
      focusWeek(Math.floor((px - m.l) / band));
    }, leave);
    plot.onkeydown = e => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      focusWeek(idx < 0 ? n - 1 : idx + (e.key === 'ArrowLeft' ? -1 : 1));
    };
  }
  onWidth(plot, render);
  root.querySelector('.pamm-foot').after(dataTable(['Week starting'].concat(D.series, ['Total']),
    D.weeks.map((w, i) => [w].concat(D.rows[i].map(v => fmt.usd(v)), [fmt.usd(totals[i])]))));
})();
</script>
</figure>
<p>Since then, volume has recovered and more venues are contributing. In the week of November 9–15, seven venues each filled over $1 million, and the largest accounted for half of the volume going to PropAMMs. The weekly chart includes El Zorro, the venue built by Zonda Markets based on our PropAMM Factory, alongside the five largest venues and the remaining makers.</p>
<p>The last $250 million took 22 days. November is averaging $13.5 million a day so far, ahead of September's $11.7 million, our strongest complete month. November 11 set the daily record at $21.8 million.</p>
<h2 id="getting-the-price-into-the-block">Getting the price into the block</h2>
<p>Having more makers available helped, but orders still needed to reach them with a usable price. Early on, this failed often enough that most router swaps in launch week ended up on Uniswap V3.</p>
<p>The fallback has been useful throughout. By the reporting cutoff, it had filled $109.5 million across 14,899 swaps, all at or above the users' minimum outputs. That is 18% of swaps and 10.8% of volume. It lets orders complete when the PropAMM path cannot fill them and Uniswap can still meet the minimum.</p>
<p>When we trace those fallbacks, the most common finding is that no fresh maker price was available in the block. The maker needs to get its update to the builder, the builder needs to place it before the swap, and the taker needs to route to a venue with an available price. A missed connection anywhere along that path can leave an order without a PropAMM quote.</p>
<p>Solving this has meant working with the participants on each part of the path. Builders improved the placement of price updates ahead of swaps. One of the biggest changes came in late July, when the fallback rate in blocks built by Titan, BuilderNet and Quasar fell from 27% to 10% in a week.</p>
<p>We worked with makers to get their updates to every builder and investigate quotes that failed on-chain. For integrators, we built SDK quoting against the prices makers are streaming, so their routing decisions can use a more current view of liquidity than stale on-chain state.</p>
<p>New flow can expose integration problems again. The increase in fallbacks in the second half of October came with a new aggregator whose orders initially fell back more often than existing flow. The rate declined as that integration settled.</p>
<p>Across the router, the fallback rate has fallen from 76% in launch week to 10.1% in the week of November 9–15. Builder coverage explains much of the remaining gap. In that last complete week, the rate was 6.9% for Titan, BuilderNet and Quasar, compared with 59% for everyone else. Those three builders account for the blocks containing 92% of all router swaps.</p>
<figure class="pamm pamm-fallback">
<style>
.pamm{
  --pv-surface:#1a1c1f; --pv-border:rgba(255,255,255,.09);
  --pv-ink:#f0efec; --pv-ink2:#c3c2b7; --pv-muted:#8f8d86;
  --pv-grid:rgba(255,255,255,.07); --pv-axis:rgba(255,255,255,.2);
  --pv-s1:#3987e5; --pv-s2:#d95926; --pv-s3:#199e70; --pv-s4:#c98500; --pv-s5:#d55181; --pv-s6:#008300; --pv-s7:#9085e9;
  --pv-neutral:#6f737a; --pv-tip:#0d0e10; --pv-wash:rgba(255,255,255,.06);
  --pv-good:#0ca30c; --pv-bad:#d03b3b;
  box-sizing:border-box; position:relative; margin-left:0; margin-right:0; padding:22px 22px 16px;
  background:var(--pv-surface); border:1px solid var(--pv-border); border-radius:12px;
  color:var(--pv-ink); font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;
  font-size:14px; line-height:1.45; font-weight:400; letter-spacing:0; text-align:left;
  -webkit-font-smoothing:antialiased;
}
html[data-theme="light"] .pamm{
  --pv-surface:#fcfcfb; --pv-border:rgba(11,11,11,.1);
  --pv-ink:#0b0b0b; --pv-ink2:#52514e; --pv-muted:#7a7873;
  --pv-grid:#e8e7e1; --pv-axis:#c3c2b7;
  --pv-s1:#2a78d6; --pv-s2:#eb6834; --pv-s3:#1baf7a; --pv-s4:#eda100; --pv-s5:#e87ba4; --pv-s6:#008300; --pv-s7:#6250d6;
  --pv-neutral:#a3a19b; --pv-tip:#ffffff; --pv-wash:rgba(11,11,11,.05);
}
.pamm *, .pamm *::before, .pamm *::after{box-sizing:border-box}
.pamm .pamm-title{margin:0; font-size:17px; line-height:1.3; font-weight:600; color:var(--pv-ink)}
.pamm .pamm-sub{margin:4px 0 0; font-size:13.5px; line-height:1.45; color:var(--pv-ink2)}
.pamm .pamm-head{display:flex; flex-wrap:wrap; gap:10px 16px; align-items:flex-start; justify-content:space-between; margin-bottom:14px}
.pamm .pamm-head > div:first-child{flex:1 1 300px; min-width:0}
.pamm .pamm-seg{display:inline-flex; flex-wrap:wrap; padding:2px; border-radius:8px; background:var(--pv-wash); flex:0 0 auto}
.pamm .pamm-seg button{appearance:none; -webkit-appearance:none; margin:0; padding:5px 11px; border:0; border-radius:6px;
  background:transparent; color:var(--pv-ink2); font:inherit; font-size:12.5px; line-height:1.3; font-weight:500; cursor:pointer}
.pamm .pamm-seg button:hover{color:var(--pv-ink)}
.pamm .pamm-seg button[aria-pressed="true"]{background:var(--pv-ink); color:var(--pv-surface)}
.pamm button:focus-visible, .pamm .pamm-plot:focus-visible, .pamm summary:focus-visible{outline:2px solid var(--pv-s1); outline-offset:2px}
.pamm .pamm-plot{position:relative; width:100%; outline:none; touch-action:pan-y}
.pamm .pamm-plot svg{display:block; width:100%; height:auto; overflow:visible; max-width:none}
.pamm svg text{font-family:inherit; font-size:11.5px; fill:var(--pv-muted); font-variant-numeric:tabular-nums}
.pamm svg text.pamm-lab{fill:var(--pv-ink2); font-size:12px}
.pamm svg text.pamm-lab-strong{fill:var(--pv-ink); font-size:12px; font-weight:600}
.pamm svg .pamm-grid{stroke:var(--pv-grid); stroke-width:1; shape-rendering:crispEdges}
.pamm svg .pamm-axis{stroke:var(--pv-axis); stroke-width:1; shape-rendering:crispEdges}
.pamm svg .pamm-cross{stroke:var(--pv-axis); stroke-width:1; shape-rendering:crispEdges; pointer-events:none}
.pamm .pamm-legend{display:flex; flex-wrap:wrap; gap:6px 16px; margin:0 0 10px; padding:0; list-style:none; font-size:12.5px; color:var(--pv-ink2)}
.pamm .pamm-legend span{display:inline-flex; align-items:center; gap:6px; white-space:nowrap}
.pamm .pamm-legend i{display:inline-block; width:10px; height:10px; border-radius:2px; flex:0 0 auto}
.pamm .pamm-legend i.pamm-key-line{width:14px; height:2px; border-radius:1px}
.pamm .pamm-tip{position:absolute; z-index:5; top:0; left:0; min-width:150px; max-width:300px; padding:9px 11px; border-radius:8px;
  background:var(--pv-tip); border:1px solid var(--pv-border); box-shadow:0 6px 20px rgba(0,0,0,.35);
  font-size:12.5px; line-height:1.4; color:var(--pv-ink2); pointer-events:none; opacity:0; transition:opacity .08s linear}
.pamm .pamm-tip[data-on="1"]{opacity:1}
.pamm .pamm-tip-title{margin-bottom:5px; font-weight:600; color:var(--pv-ink)}
.pamm .pamm-tip-row{display:flex; align-items:center; gap:7px; justify-content:space-between}
.pamm .pamm-tip-row b{font-weight:600; color:var(--pv-ink); font-variant-numeric:tabular-nums; white-space:nowrap; margin-left:auto; padding-left:12px}
.pamm .pamm-tip-row i{display:inline-block; width:12px; height:2px; border-radius:1px; flex:0 0 auto}
.pamm .pamm-tip-row i.pamm-nokey{background:transparent}
.pamm .pamm-foot{margin:12px 0 0; padding:0; text-align:left; font-size:12px; line-height:1.45; color:var(--pv-muted)}
.pamm .pamm-foot a{color:var(--pv-ink2); text-decoration:underline}
.pamm details.pamm-data{margin-top:8px; font-size:12px; color:var(--pv-muted)}
.pamm details.pamm-data summary{display:inline-block; cursor:pointer; color:var(--pv-ink2); list-style:none; text-decoration:underline; text-underline-offset:2px}
.pamm details.pamm-data summary::-webkit-details-marker{display:none}
.pamm .pamm-table{margin-top:8px; max-height:260px; overflow:auto; border:1px solid var(--pv-border); border-radius:8px; font-variant-numeric:tabular-nums}
.pamm .pamm-tr{display:grid; grid-template-columns:var(--pamm-cols); gap:0 12px; padding:4px 10px; min-width:max-content}
.pamm .pamm-tr > span{white-space:nowrap; text-align:right; color:var(--pv-ink2)}
.pamm .pamm-tr > span:first-child{text-align:left}
.pamm .pamm-tr.pamm-th{position:sticky; top:0; background:var(--pv-surface); border-bottom:1px solid var(--pv-border)}
.pamm .pamm-tr.pamm-th > span{color:var(--pv-muted); font-weight:600; white-space:normal}
@media (max-width:520px){
  .pamm{padding:16px 14px 12px; border-radius:10px}
  .pamm .pamm-title{font-size:16px}
}
@media (prefers-reduced-motion:reduce){ .pamm *{transition:none !important; animation:none !important} }
</style>
<div class="pamm-head">
<div>
<div class="pamm-title" role="heading" aria-level="3">Fallback rate: 76% in launch week, 10.1% now</div>
<p class="pamm-sub">Share of router swaps filled by the Uniswap V3 fallback each week, and the same rate split by who built the block.</p>
</div>
</div>
<div data-slot="legend"></div>
<div class="pamm-plot" tabindex="0" role="img" aria-label="Weekly share of router swaps that fell back to Uniswap V3. It falls from 76% in launch week to 10.1% in the week of Nov 9–15. In blocks built by Titan, BuilderNet or Quasar it is 6.9%; in all other blocks it is 59%."></div>
<figcaption class="pamm-foot">A fallback is any swap filled by Uniswap V3 instead of a PropAMM. Builder as reported in each block's extra data. Weeks run Monday to Sunday, UTC.</figcaption>
<script>
(function () {
  const root = document.currentScript.closest('.pamm');
  const D = {"weeks":["2026-06-29","2026-07-06","2026-07-13","2026-07-20","2026-07-27","2026-08-03","2026-08-10","2026-08-17","2026-08-24","2026-08-31","2026-09-07","2026-09-14","2026-09-21","2026-09-28","2026-10-05","2026-10-12","2026-10-19","2026-10-26","2026-11-02","2026-11-09"],"rows":[[76.27,70.97,100.0,1061,237],[37.8,28.78,100.0,2491,361],[43.14,33.98,100.0,2010,324],[35.34,26.74,100.0,2528,336],[17.85,9.59,99.71,3441,347],[16.41,10.29,94.52,2798,219],[15.54,7.49,99.22,2682,258],[11.85,7.15,93.63,6571,377],[11.76,6.64,90.07,6463,423],[15.04,10.25,85.79,5404,366],[16.36,10.32,93.91,6114,476],[14.19,9.55,92.62,5035,298],[7.63,4.43,83.55,3611,152],[7.66,4.53,74.19,2629,124],[9.37,5.68,71.72,2448,145],[18.64,14.11,89.38,2501,160],[28.97,23.84,84.18,3611,335],[19.12,14.1,72.95,3923,366],[14.02,9.47,65.67,5292,466],[10.14,6.9,58.72,5158,344]],"big":"Titan · BuilderNet · Quasar"};
// Helpers compartidos. build.py los incrusta dentro del IIFE de cada tarjeta,
// así que nada de esto queda en el scope global de la página.
// El blog carga MathJax en todas las páginas, con `$…$` como fórmula: un párrafo con dos
// montos en dólares se vuelve una fórmula en cursiva. Cualquiera de las tarjetas marca el
// cuerpo del post para que MathJax no lo procese. Llega a tiempo porque MathJax espera al
// evento load de la página, y las tarjetas corren mientras se lee el HTML.
(root.closest('.gh-content') || root.parentElement)?.classList.add('tex2jax_ignore');
const NS = 'http://www.w3.org/2000/svg';
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
// Sin animaciones si el lector las desactivó (o si la vista previa lo pide para las capturas).
const STILL = window.PAMM_STILL === true || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
function mk(ns, tag, attrs, kids) {
  const e = ns ? document.createElementNS(ns, tag) : document.createElement(tag);
  for (const k in attrs || {}) {
    const v = attrs[k];
    if (v == null) continue;
    if (k === 'text') e.textContent = v;            // los nombres son datos: siempre textContent
    else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v);
  }
  (kids || []).forEach(c => { if (c != null) e.append(c); });
  return e;
}
const h = (tag, attrs, ...kids) => mk(null, tag, attrs, kids.flat());
const s = (tag, attrs, ...kids) => mk(NS, tag, attrs, kids.flat());
const fmt = {
  int: v => Math.round(v).toLocaleString('en-US'),
  usd(v) {                                           // compacto: $21.8M, $1.01B, $950K
    const a = Math.abs(v);
    if (a >= 1e9) return '$' + (v / 1e9).toFixed(a >= 1e10 ? 1 : 2) + 'B';
    if (a >= 1e6) return '$' + (v / 1e6).toFixed(a >= 1e8 ? 0 : 1) + 'M';
    if (a >= 1e3) return '$' + (v / 1e3).toFixed(a >= 1e5 ? 0 : 1) + 'K';
    return '$' + v.toFixed(0);
  },
  usdFull: v => '$' + Math.round(v).toLocaleString('en-US'),
  axis(v) {                                          // ticks del eje: $0, $250M, $1B, $5K
    if (v === 0) return '$0';
    if (v >= 1e9) return '$' + +(v / 1e9).toFixed(2) + 'B';
    if (v >= 1e6) return '$' + +(v / 1e6).toFixed(1) + 'M';
    if (v >= 1e3) return '$' + +(v / 1e3).toFixed(1) + 'K';
    return '$' + v;
  },
  pct: (v, d) => v.toFixed(d == null ? 1 : d) + '%',
  date(iso) { const p = iso.split('-'); return MONTHS[+p[1] - 1] + ' ' + (+p[2]); },
  dateLong(iso) { const p = iso.split('-'); return MONTHS[+p[1] - 1] + ' ' + (+p[2]) + ', ' + p[0]; },
};
// Ticks «lindos» de 0 a max: devuelve {step, max, ticks}.
function niceTicks(max, n) {
  const raw = max / (n || 4), mag = Math.pow(10, Math.floor(Math.log10(raw))), r = raw / mag;
  const step = (r <= 1 ? 1 : r <= 2 ? 2 : r <= 2.5 ? 2.5 : r <= 5 ? 5 : 10) * mag;
  const top = Math.ceil(max / step - 1e-9) * step, ticks = [];
  for (let v = 0; v <= top + step / 2; v += step) ticks.push(v);
  return { step, max: top, ticks };
}
// Índices donde arranca cada mes en una lista de fechas ISO (para el eje X).
const monthStarts = dates => dates.map((d, i) => (d.slice(8) === '01' ? i : -1)).filter(i => i >= 0);
// Tooltip único por tarjeta. rows: [{key: color|null, label, value}]
function makeTip(root) {
  const el = h('div', { class: 'pamm-tip', role: 'status', 'aria-live': 'polite' });
  root.append(el);
  return {
    show(x, y, title, rows) {
      el.replaceChildren(h('div', { class: 'pamm-tip-title', text: title }), ...rows.map(r => {
        const key = h('i', { class: r.key ? '' : 'pamm-nokey' });
        if (r.key) key.style.background = r.key;
        return h('div', { class: 'pamm-tip-row' }, key, h('span', { text: r.label }), h('b', { text: r.value }));
      }));
      el.dataset.on = '1';
      const W = root.clientWidth, w = el.offsetWidth, hh = el.offsetHeight;
      let left = x + 14; if (left + w > W - 4) left = x - w - 14; if (left < 4) left = 4;
      let top = y - hh - 12; if (top < 4) top = y + 16;
      el.style.transform = 'translate(' + Math.round(left) + 'px,' + Math.round(top) + 'px)';
    },
    hide() { el.dataset.on = '0'; },
  };
}
// Control segmentado: opts = [[valor, etiqueta], ...]
function segmented(label, opts, current, onChange) {
  const box = h('div', { class: 'pamm-seg', role: 'group', 'aria-label': label });
  opts.forEach(([val, text]) => {
    box.append(h('button', {
      type: 'button', text, 'aria-pressed': String(val === current),
      onclick() {
        box.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === this)));
        onChange(val);
      },
    }));
  });
  return box;
}
function legend(items, line) {                       // items: [[color, etiqueta], ...]
  return h('div', { class: 'pamm-legend' }, items.map(([color, text]) => {
    const key = h('i', { class: line ? 'pamm-key-line' : '' });
    key.style.background = color;
    return h('span', {}, key, document.createTextNode(text));
  }));
}
// Vista de tabla: el gemelo accesible de cada gráfico. Sin <table>, porque el
// tema del blog le pone estilos pesados a las tablas dentro del post.
function dataTable(cols, rows) {
  // Con muchas columnas, anchos fijos (y scroll horizontal): así encabezado y filas quedan alineados.
  const grid = cols.length > 5 ? '104px repeat(' + (cols.length - 1) + ', 108px)'
    : 'minmax(90px,1.2fr) ' + cols.slice(1).map(() => 'minmax(70px,1fr)').join(' ');
  const row = (cells, head) => {
    const r = h('div', { class: 'pamm-tr' + (head ? ' pamm-th' : ''), role: 'row' },
      cells.map(c => h('span', { role: head ? 'columnheader' : 'cell', text: String(c) })));
    r.style.setProperty('--pamm-cols', grid);
    return r;
  };
  return h('details', { class: 'pamm-data' },
    h('summary', { text: 'View the data as a table' }),
    h('div', { class: 'pamm-table', role: 'table', tabindex: '0' }, row(cols, true), rows.map(r => row(r))));
}
// Lectura con mouse, con el dedo (tap o arrastre) y con foco de teclado.
// onPoint recibe la posición dentro del gráfico. Con el dedo no hay «leave» al
// levantarlo: el tooltip queda hasta que se toca fuera del gráfico.
function bindHover(plot, onPoint, onLeave) {
  const at = e => { const b = plot.getBoundingClientRect(); onPoint(e.clientX - b.left, e.clientY - b.top); };
  plot.onpointerdown = at;
  plot.onpointermove = at;
  plot.onpointerleave = e => { if (e.pointerType !== 'touch') onLeave(); };
  plot.onblur = onLeave;
  plot._leave = onLeave;
  if (!plot.dataset.bound) {                         // una sola vez, aunque el gráfico se redibuje
    plot.dataset.bound = '1';
    document.addEventListener('pointerdown', e => { if (!plot.contains(e.target) && plot._leave) plot._leave(); });
  }
}
// Redibuja cuando cambia el ancho del contenedor.
function onWidth(el, fn) {
  let last = -1, raf = 0;
  const run = () => { const w = Math.round(el.clientWidth); if (w && w !== last) { last = w; fn(w); } };
  if (window.ResizeObserver) new ResizeObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(run); }).observe(el);
  else window.addEventListener('resize', run);
  run();
}
function onceVisible(el, fn) {
  if (!window.IntersectionObserver) return fn();
  const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); fn(); } }, { threshold: 0.35 });
  io.observe(el);
}
  const SERIES = [
    { name: 'All swaps', color: 'var(--pv-ink)', w: 2.5 },
    { name: 'Blocks built by ' + D.big.replace(/ · ([^·]+)$/, ' or $1').replace(/ · /g, ', '), color: 'var(--pv-s1)', w: 2 },
    { name: 'Blocks built by anyone else', color: 'var(--pv-s2)', w: 2 },
  ];
  const plot = root.querySelector('.pamm-plot');
  const tip = makeTip(plot);
  const n = D.weeks.length;
  const weekLabel = iso => {
    const a = new Date(iso + 'T00:00:00Z'), b = new Date(a.getTime() + 6 * 864e5);
    const f = d => MONTHS[d.getUTCMonth()] + ' ' + d.getUTCDate();
    return 'Week of ' + f(a) + ' – ' + (a.getUTCMonth() === b.getUTCMonth() ? b.getUTCDate() : f(b));
  };
  let idx = -1;
  root.querySelector('[data-slot="legend"]').append(legend(SERIES.map(sr => [sr.color, sr.name]), true));
  function render(W) {
    const small = W < 460, H = small ? 250 : 310;
    const m = { l: 40, r: 50, t: 12, b: 26 }, iw = W - m.l - m.r, ih = H - m.t - m.b;
    const x = i => m.l + (n === 1 ? 0 : (i / (n - 1)) * iw);
    const y = v => m.t + ih - (v / 100) * ih;
    const svg = s('svg', { viewBox: '0 0 ' + W + ' ' + H, width: W, height: H, 'aria-hidden': 'true' });
    [0, 25, 50, 75, 100].forEach(v => {
      svg.append(s('line', { class: v === 0 ? 'pamm-axis' : 'pamm-grid', x1: m.l, x2: W - m.r, y1: y(v), y2: y(v) }));
      svg.append(s('text', { x: m.l - 8, y: y(v) + 4, 'text-anchor': 'end', text: v + '%' }));
    });
    D.weeks.forEach((w, i) => {
      if (i > 0 && w.slice(5, 7) === D.weeks[i - 1].slice(5, 7)) return;
      if (i + 1 < n && D.weeks[i + 1].slice(5, 7) !== w.slice(5, 7)) return;   // mes con una sola semana
      svg.append(s('line', { class: 'pamm-axis', x1: x(i), x2: x(i), y1: m.t + ih, y2: m.t + ih + 4 }));
      svg.append(s('text', { x: x(i) + 4, y: H - 6, text: MONTHS[+w.slice(5, 7) - 1] }));
    });
    // líneas: primero los dos grupos, arriba de todo el total
    [2, 1, 0].forEach(k => {
      svg.append(s('path', { fill: 'none', stroke: SERIES[k].color, 'stroke-width': SERIES[k].w, 'stroke-linejoin': 'round', 'stroke-linecap': 'round',
        d: 'M' + D.rows.map((r, i) => x(i).toFixed(1) + ',' + y(r[k]).toFixed(1)).join('L') }));
    });
    // valor al final de cada línea; si dos quedan pegados se separan lo justo
    const last = D.rows[n - 1];
    const ends = SERIES.map((sr, k) => ({ k, y: y(last[k]), ly: y(last[k]) })).sort((a, b) => a.ly - b.ly);
    for (let pass = 0; pass < 4; pass++) for (let i = 1; i < ends.length; i++) {
      const d = 14 - (ends[i].ly - ends[i - 1].ly);
      if (d > 0) { ends[i - 1].ly -= d / 2; ends[i].ly += d / 2; }
    }
    ends.forEach(e => {
      svg.append(s('circle', { cx: x(n - 1), cy: e.y, r: 4.5, fill: SERIES[e.k].color, stroke: 'var(--pv-surface)', 'stroke-width': 2 }));
      svg.append(s('text', { class: e.k === 0 ? 'pamm-lab-strong' : 'pamm-lab', x: x(n - 1) + 9, y: e.ly + 4, text: fmt.pct(last[e.k], last[e.k] < 20 ? 1 : 0) }));
    });
    const cross = s('line', { class: 'pamm-cross', y1: m.t, y2: m.t + ih, visibility: 'hidden' });
    const marks = SERIES.map(sr => s('circle', { r: 4, fill: sr.color, stroke: 'var(--pv-surface)', 'stroke-width': 2, visibility: 'hidden', 'pointer-events': 'none' }));
    svg.append(cross, ...marks);
    plot.querySelector('svg') ? plot.replaceChild(svg, plot.querySelector('svg')) : plot.prepend(svg);
    function focusWeek(i) {
      idx = Math.max(0, Math.min(n - 1, i));
      const r = D.rows[idx], px = x(idx);
      cross.setAttribute('x1', px); cross.setAttribute('x2', px); cross.setAttribute('visibility', 'visible');
      marks.forEach((c, k) => { c.setAttribute('cx', px); c.setAttribute('cy', y(r[k])); c.setAttribute('visibility', 'visible'); });
      tip.show(px, y(Math.max(r[0], r[1], r[2])), weekLabel(D.weeks[idx]), [
        { key: SERIES[0].color, label: 'All swaps', value: fmt.pct(r[0]) },
        { key: SERIES[1].color, label: D.big, value: fmt.pct(r[1]) },
        { key: SERIES[2].color, label: 'Everyone else', value: fmt.pct(r[2]) },
        { label: 'Swaps: ' + fmt.int(r[3]) + ' and ' + fmt.int(r[4]), value: '' },
      ]);
    }
    const leave = () => { idx = -1; cross.setAttribute('visibility', 'hidden'); marks.forEach(c => c.setAttribute('visibility', 'hidden')); tip.hide(); };
    bindHover(plot, px => focusWeek(Math.round(((px - m.l) / iw) * (n - 1))), leave);
    plot.onkeydown = e => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      focusWeek(idx < 0 ? n - 1 : idx + (e.key === 'ArrowLeft' ? -1 : 1));
    };
  }
  onWidth(plot, render);
  root.querySelector('.pamm-foot').after(dataTable(['Week starting', 'All swaps', D.big, 'Everyone else'],
    D.weeks.map((w, i) => [w, fmt.pct(D.rows[i][0]), fmt.pct(D.rows[i][1]), fmt.pct(D.rows[i][2])])));
})();
</script>
</figure>
<p>In July, almost every router swap in a block built by someone other than Titan, BuilderNet or Quasar ended up on Uniswap V3. By November 9–15, that share had fallen to 59%. More builders are now including fresh maker prices before swaps, allowing PropAMMs to fill orders that previously had to use the fallback.</p>
<h2 id="the-flow-we-are-building-for">The flow we are building for</h2>
<p>Almost all router swaps arrive through another contract. Aggregators, solvers and arbitrage bots account for 99.3% of them, in transactions sent from 26,268 distinct addresses. For the person making the trade, the router can be an intermediate step they never interact with directly.</p>
<p>That makes the work on venue maintenance and execution reliability useful beyond the integrations themselves. An aggregator can keep its connection to the router while we add makers, follow redeployments and work on the conditions that let their quotes execute.</p>
<p>Order sizes also help explain where we are putting our development effort. The median swap is $1,200, and nearly half of swaps are below $1,000. But orders of at least $10,000 account for 89% of volume. Twenty-seven swaps have exceeded $1 million; the largest was $1.72 million.</p>
<figure class="pamm pamm-sizes">
<style>
.pamm{
  --pv-surface:#1a1c1f; --pv-border:rgba(255,255,255,.09);
  --pv-ink:#f0efec; --pv-ink2:#c3c2b7; --pv-muted:#8f8d86;
  --pv-grid:rgba(255,255,255,.07); --pv-axis:rgba(255,255,255,.2);
  --pv-s1:#3987e5; --pv-s2:#d95926; --pv-s3:#199e70; --pv-s4:#c98500; --pv-s5:#d55181; --pv-s6:#008300; --pv-s7:#9085e9;
  --pv-neutral:#6f737a; --pv-tip:#0d0e10; --pv-wash:rgba(255,255,255,.06);
  --pv-good:#0ca30c; --pv-bad:#d03b3b;
  box-sizing:border-box; position:relative; margin-left:0; margin-right:0; padding:22px 22px 16px;
  background:var(--pv-surface); border:1px solid var(--pv-border); border-radius:12px;
  color:var(--pv-ink); font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;
  font-size:14px; line-height:1.45; font-weight:400; letter-spacing:0; text-align:left;
  -webkit-font-smoothing:antialiased;
}
html[data-theme="light"] .pamm{
  --pv-surface:#fcfcfb; --pv-border:rgba(11,11,11,.1);
  --pv-ink:#0b0b0b; --pv-ink2:#52514e; --pv-muted:#7a7873;
  --pv-grid:#e8e7e1; --pv-axis:#c3c2b7;
  --pv-s1:#2a78d6; --pv-s2:#eb6834; --pv-s3:#1baf7a; --pv-s4:#eda100; --pv-s5:#e87ba4; --pv-s6:#008300; --pv-s7:#6250d6;
  --pv-neutral:#a3a19b; --pv-tip:#ffffff; --pv-wash:rgba(11,11,11,.05);
}
.pamm *, .pamm *::before, .pamm *::after{box-sizing:border-box}
.pamm .pamm-title{margin:0; font-size:17px; line-height:1.3; font-weight:600; color:var(--pv-ink)}
.pamm .pamm-sub{margin:4px 0 0; font-size:13.5px; line-height:1.45; color:var(--pv-ink2)}
.pamm .pamm-head{display:flex; flex-wrap:wrap; gap:10px 16px; align-items:flex-start; justify-content:space-between; margin-bottom:14px}
.pamm .pamm-head > div:first-child{flex:1 1 300px; min-width:0}
.pamm .pamm-seg{display:inline-flex; flex-wrap:wrap; padding:2px; border-radius:8px; background:var(--pv-wash); flex:0 0 auto}
.pamm .pamm-seg button{appearance:none; -webkit-appearance:none; margin:0; padding:5px 11px; border:0; border-radius:6px;
  background:transparent; color:var(--pv-ink2); font:inherit; font-size:12.5px; line-height:1.3; font-weight:500; cursor:pointer}
.pamm .pamm-seg button:hover{color:var(--pv-ink)}
.pamm .pamm-seg button[aria-pressed="true"]{background:var(--pv-ink); color:var(--pv-surface)}
.pamm button:focus-visible, .pamm .pamm-plot:focus-visible, .pamm summary:focus-visible{outline:2px solid var(--pv-s1); outline-offset:2px}
.pamm .pamm-plot{position:relative; width:100%; outline:none; touch-action:pan-y}
.pamm .pamm-plot svg{display:block; width:100%; height:auto; overflow:visible; max-width:none}
.pamm svg text{font-family:inherit; font-size:11.5px; fill:var(--pv-muted); font-variant-numeric:tabular-nums}
.pamm svg text.pamm-lab{fill:var(--pv-ink2); font-size:12px}
.pamm svg text.pamm-lab-strong{fill:var(--pv-ink); font-size:12px; font-weight:600}
.pamm svg .pamm-grid{stroke:var(--pv-grid); stroke-width:1; shape-rendering:crispEdges}
.pamm svg .pamm-axis{stroke:var(--pv-axis); stroke-width:1; shape-rendering:crispEdges}
.pamm svg .pamm-cross{stroke:var(--pv-axis); stroke-width:1; shape-rendering:crispEdges; pointer-events:none}
.pamm .pamm-legend{display:flex; flex-wrap:wrap; gap:6px 16px; margin:0 0 10px; padding:0; list-style:none; font-size:12.5px; color:var(--pv-ink2)}
.pamm .pamm-legend span{display:inline-flex; align-items:center; gap:6px; white-space:nowrap}
.pamm .pamm-legend i{display:inline-block; width:10px; height:10px; border-radius:2px; flex:0 0 auto}
.pamm .pamm-legend i.pamm-key-line{width:14px; height:2px; border-radius:1px}
.pamm .pamm-tip{position:absolute; z-index:5; top:0; left:0; min-width:150px; max-width:300px; padding:9px 11px; border-radius:8px;
  background:var(--pv-tip); border:1px solid var(--pv-border); box-shadow:0 6px 20px rgba(0,0,0,.35);
  font-size:12.5px; line-height:1.4; color:var(--pv-ink2); pointer-events:none; opacity:0; transition:opacity .08s linear}
.pamm .pamm-tip[data-on="1"]{opacity:1}
.pamm .pamm-tip-title{margin-bottom:5px; font-weight:600; color:var(--pv-ink)}
.pamm .pamm-tip-row{display:flex; align-items:center; gap:7px; justify-content:space-between}
.pamm .pamm-tip-row b{font-weight:600; color:var(--pv-ink); font-variant-numeric:tabular-nums; white-space:nowrap; margin-left:auto; padding-left:12px}
.pamm .pamm-tip-row i{display:inline-block; width:12px; height:2px; border-radius:1px; flex:0 0 auto}
.pamm .pamm-tip-row i.pamm-nokey{background:transparent}
.pamm .pamm-foot{margin:12px 0 0; padding:0; text-align:left; font-size:12px; line-height:1.45; color:var(--pv-muted)}
.pamm .pamm-foot a{color:var(--pv-ink2); text-decoration:underline}
.pamm details.pamm-data{margin-top:8px; font-size:12px; color:var(--pv-muted)}
.pamm details.pamm-data summary{display:inline-block; cursor:pointer; color:var(--pv-ink2); list-style:none; text-decoration:underline; text-underline-offset:2px}
.pamm details.pamm-data summary::-webkit-details-marker{display:none}
.pamm .pamm-table{margin-top:8px; max-height:260px; overflow:auto; border:1px solid var(--pv-border); border-radius:8px; font-variant-numeric:tabular-nums}
.pamm .pamm-tr{display:grid; grid-template-columns:var(--pamm-cols); gap:0 12px; padding:4px 10px; min-width:max-content}
.pamm .pamm-tr > span{white-space:nowrap; text-align:right; color:var(--pv-ink2)}
.pamm .pamm-tr > span:first-child{text-align:left}
.pamm .pamm-tr.pamm-th{position:sticky; top:0; background:var(--pv-surface); border-bottom:1px solid var(--pv-border)}
.pamm .pamm-tr.pamm-th > span{color:var(--pv-muted); font-weight:600; white-space:normal}
@media (max-width:520px){
  .pamm{padding:16px 14px 12px; border-radius:10px}
  .pamm .pamm-title{font-size:16px}
}
@media (prefers-reduced-motion:reduce){ .pamm *{transition:none !important; animation:none !important} }
</style>
<div class="pamm-head">
<div>
<div class="pamm-title" role="heading" aria-level="3">Small swaps are most of the count, large swaps are most of the volume</div>
<p class="pamm-sub">Each trade-size band as a share of the number of swaps and as a share of the dollars.</p>
</div>
</div>
<div data-slot="legend"></div>
<div class="pamm-plot" tabindex="0" role="img" aria-label="Share of swaps and share of volume by trade size. Swaps under 1,000 dollars are 47% of swaps and 1.1% of volume; swaps of 10,000 dollars or more are 22% of swaps and 89% of volume."></div>
<figcaption class="pamm-foot">All swaps with a stablecoin leg since June 1, 2026. Median swap: $1,200. Largest: $1.72M.</figcaption>
<script>
(function () {
  const root = document.currentScript.closest('.pamm');
  const D = {"rows":[["Under $100",12393,640363,14.99,0.06],["$100 – $1K",26740,10776299,32.34,1.07],["$1K – $10K",25156,104394740,30.42,10.34],["$10K – $100K",16741,500586391,20.25,49.59],["$100K – $1M",1632,358105612,1.97,35.48],["$1M and up",27,34890491,0.03,3.46]]};
// Helpers compartidos. build.py los incrusta dentro del IIFE de cada tarjeta,
// así que nada de esto queda en el scope global de la página.
// El blog carga MathJax en todas las páginas, con `$…$` como fórmula: un párrafo con dos
// montos en dólares se vuelve una fórmula en cursiva. Cualquiera de las tarjetas marca el
// cuerpo del post para que MathJax no lo procese. Llega a tiempo porque MathJax espera al
// evento load de la página, y las tarjetas corren mientras se lee el HTML.
(root.closest('.gh-content') || root.parentElement)?.classList.add('tex2jax_ignore');
const NS = 'http://www.w3.org/2000/svg';
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
// Sin animaciones si el lector las desactivó (o si la vista previa lo pide para las capturas).
const STILL = window.PAMM_STILL === true || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
function mk(ns, tag, attrs, kids) {
  const e = ns ? document.createElementNS(ns, tag) : document.createElement(tag);
  for (const k in attrs || {}) {
    const v = attrs[k];
    if (v == null) continue;
    if (k === 'text') e.textContent = v;            // los nombres son datos: siempre textContent
    else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v);
  }
  (kids || []).forEach(c => { if (c != null) e.append(c); });
  return e;
}
const h = (tag, attrs, ...kids) => mk(null, tag, attrs, kids.flat());
const s = (tag, attrs, ...kids) => mk(NS, tag, attrs, kids.flat());
const fmt = {
  int: v => Math.round(v).toLocaleString('en-US'),
  usd(v) {                                           // compacto: $21.8M, $1.01B, $950K
    const a = Math.abs(v);
    if (a >= 1e9) return '$' + (v / 1e9).toFixed(a >= 1e10 ? 1 : 2) + 'B';
    if (a >= 1e6) return '$' + (v / 1e6).toFixed(a >= 1e8 ? 0 : 1) + 'M';
    if (a >= 1e3) return '$' + (v / 1e3).toFixed(a >= 1e5 ? 0 : 1) + 'K';
    return '$' + v.toFixed(0);
  },
  usdFull: v => '$' + Math.round(v).toLocaleString('en-US'),
  axis(v) {                                          // ticks del eje: $0, $250M, $1B, $5K
    if (v === 0) return '$0';
    if (v >= 1e9) return '$' + +(v / 1e9).toFixed(2) + 'B';
    if (v >= 1e6) return '$' + +(v / 1e6).toFixed(1) + 'M';
    if (v >= 1e3) return '$' + +(v / 1e3).toFixed(1) + 'K';
    return '$' + v;
  },
  pct: (v, d) => v.toFixed(d == null ? 1 : d) + '%',
  date(iso) { const p = iso.split('-'); return MONTHS[+p[1] - 1] + ' ' + (+p[2]); },
  dateLong(iso) { const p = iso.split('-'); return MONTHS[+p[1] - 1] + ' ' + (+p[2]) + ', ' + p[0]; },
};
// Ticks «lindos» de 0 a max: devuelve {step, max, ticks}.
function niceTicks(max, n) {
  const raw = max / (n || 4), mag = Math.pow(10, Math.floor(Math.log10(raw))), r = raw / mag;
  const step = (r <= 1 ? 1 : r <= 2 ? 2 : r <= 2.5 ? 2.5 : r <= 5 ? 5 : 10) * mag;
  const top = Math.ceil(max / step - 1e-9) * step, ticks = [];
  for (let v = 0; v <= top + step / 2; v += step) ticks.push(v);
  return { step, max: top, ticks };
}
// Índices donde arranca cada mes en una lista de fechas ISO (para el eje X).
const monthStarts = dates => dates.map((d, i) => (d.slice(8) === '01' ? i : -1)).filter(i => i >= 0);
// Tooltip único por tarjeta. rows: [{key: color|null, label, value}]
function makeTip(root) {
  const el = h('div', { class: 'pamm-tip', role: 'status', 'aria-live': 'polite' });
  root.append(el);
  return {
    show(x, y, title, rows) {
      el.replaceChildren(h('div', { class: 'pamm-tip-title', text: title }), ...rows.map(r => {
        const key = h('i', { class: r.key ? '' : 'pamm-nokey' });
        if (r.key) key.style.background = r.key;
        return h('div', { class: 'pamm-tip-row' }, key, h('span', { text: r.label }), h('b', { text: r.value }));
      }));
      el.dataset.on = '1';
      const W = root.clientWidth, w = el.offsetWidth, hh = el.offsetHeight;
      let left = x + 14; if (left + w > W - 4) left = x - w - 14; if (left < 4) left = 4;
      let top = y - hh - 12; if (top < 4) top = y + 16;
      el.style.transform = 'translate(' + Math.round(left) + 'px,' + Math.round(top) + 'px)';
    },
    hide() { el.dataset.on = '0'; },
  };
}
// Control segmentado: opts = [[valor, etiqueta], ...]
function segmented(label, opts, current, onChange) {
  const box = h('div', { class: 'pamm-seg', role: 'group', 'aria-label': label });
  opts.forEach(([val, text]) => {
    box.append(h('button', {
      type: 'button', text, 'aria-pressed': String(val === current),
      onclick() {
        box.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === this)));
        onChange(val);
      },
    }));
  });
  return box;
}
function legend(items, line) {                       // items: [[color, etiqueta], ...]
  return h('div', { class: 'pamm-legend' }, items.map(([color, text]) => {
    const key = h('i', { class: line ? 'pamm-key-line' : '' });
    key.style.background = color;
    return h('span', {}, key, document.createTextNode(text));
  }));
}
// Vista de tabla: el gemelo accesible de cada gráfico. Sin <table>, porque el
// tema del blog le pone estilos pesados a las tablas dentro del post.
function dataTable(cols, rows) {
  // Con muchas columnas, anchos fijos (y scroll horizontal): así encabezado y filas quedan alineados.
  const grid = cols.length > 5 ? '104px repeat(' + (cols.length - 1) + ', 108px)'
    : 'minmax(90px,1.2fr) ' + cols.slice(1).map(() => 'minmax(70px,1fr)').join(' ');
  const row = (cells, head) => {
    const r = h('div', { class: 'pamm-tr' + (head ? ' pamm-th' : ''), role: 'row' },
      cells.map(c => h('span', { role: head ? 'columnheader' : 'cell', text: String(c) })));
    r.style.setProperty('--pamm-cols', grid);
    return r;
  };
  return h('details', { class: 'pamm-data' },
    h('summary', { text: 'View the data as a table' }),
    h('div', { class: 'pamm-table', role: 'table', tabindex: '0' }, row(cols, true), rows.map(r => row(r))));
}
// Lectura con mouse, con el dedo (tap o arrastre) y con foco de teclado.
// onPoint recibe la posición dentro del gráfico. Con el dedo no hay «leave» al
// levantarlo: el tooltip queda hasta que se toca fuera del gráfico.
function bindHover(plot, onPoint, onLeave) {
  const at = e => { const b = plot.getBoundingClientRect(); onPoint(e.clientX - b.left, e.clientY - b.top); };
  plot.onpointerdown = at;
  plot.onpointermove = at;
  plot.onpointerleave = e => { if (e.pointerType !== 'touch') onLeave(); };
  plot.onblur = onLeave;
  plot._leave = onLeave;
  if (!plot.dataset.bound) {                         // una sola vez, aunque el gráfico se redibuje
    plot.dataset.bound = '1';
    document.addEventListener('pointerdown', e => { if (!plot.contains(e.target) && plot._leave) plot._leave(); });
  }
}
// Redibuja cuando cambia el ancho del contenedor.
function onWidth(el, fn) {
  let last = -1, raf = 0;
  const run = () => { const w = Math.round(el.clientWidth); if (w && w !== last) { last = w; fn(w); } };
  if (window.ResizeObserver) new ResizeObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(run); }).observe(el);
  else window.addEventListener('resize', run);
  run();
}
function onceVisible(el, fn) {
  if (!window.IntersectionObserver) return fn();
  const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); fn(); } }, { threshold: 0.35 });
  io.observe(el);
}
  const C = ['var(--pv-s1)', 'var(--pv-s2)'];
  const plot = root.querySelector('.pamm-plot');
  const tip = makeTip(plot);
  const n = D.rows.length;
  const maxV = Math.max(...D.rows.map(r => Math.max(r[3], r[4])));
  const p1 = v => (v > 0 && v < 0.1 ? '<0.1%' : fmt.pct(v));
  let idx = -1;
  root.querySelector('[data-slot="legend"]').append(legend([[C[0], 'Share of swaps'], [C[1], 'Share of volume']]));
  function render(W) {
    const small = W < 460, bar = 11, pair = bar * 2 + 3, rowH = pair + (small ? 36 : 20);
    const labW = small ? 0 : 104, m = { l: labW + 2, r: 52, t: small ? 18 : 6, b: 4 };
    const iw = W - m.l - m.r, H = m.t + rowH * n + m.b;
    const x = v => (v / maxV) * iw;
    const svg = s('svg', { viewBox: '0 0 ' + W + ' ' + H, width: W, height: H, 'aria-hidden': 'true' });
    svg.append(s('line', { class: 'pamm-axis', x1: m.l, x2: m.l, y1: m.t - (small ? 14 : 2), y2: H - m.b }));
    const his = [];
    D.rows.forEach((r, i) => {
      const y0 = m.t + rowH * i + (rowH - pair) / 2 + (small ? 8 : 0);
      const hi = s('rect', { x: 0, y: m.t + rowH * i, width: W, height: rowH, rx: 6, fill: 'var(--pv-wash)', visibility: 'hidden', 'pointer-events': 'none' });
      his.push(hi); svg.append(hi);
      svg.append(small
        ? s('text', { class: 'pamm-lab', x: m.l + 6, y: y0 - 7, text: r[0] })
        : s('text', { class: 'pamm-lab', x: labW - 8, y: y0 + pair / 2 + 4, 'text-anchor': 'end', text: r[0] }));
      [r[3], r[4]].forEach((v, k) => {
        const w = Math.max(1, x(v)), yy = y0 + k * (bar + 3), rr = Math.min(4, w);
        svg.append(s('path', { fill: C[k],       // punta redondeada, base cuadrada
          d: 'M' + m.l + ',' + yy + 'H' + (m.l + w - rr) + 'Q' + (m.l + w) + ',' + yy + ' ' + (m.l + w) + ',' + (yy + rr) +
             'V' + (yy + bar - rr) + 'Q' + (m.l + w) + ',' + (yy + bar) + ' ' + (m.l + w - rr) + ',' + (yy + bar) + 'H' + m.l + 'Z' }));
        svg.append(s('text', { class: 'pamm-lab', x: m.l + w + 6, y: yy + bar - 1.5, text: p1(v) }));
      });
    });
    plot.querySelector('svg') ? plot.replaceChild(svg, plot.querySelector('svg')) : plot.prepend(svg);
    function focusRow(i) {
      idx = Math.max(0, Math.min(n - 1, i));
      his.forEach((el, k) => el.setAttribute('visibility', k === idx ? 'visible' : 'hidden'));
      const r = D.rows[idx];
      tip.show(m.l + x(Math.max(r[3], r[4])) / 2, m.t + rowH * idx, r[0], [
        { key: C[0], label: fmt.int(r[1]) + ' swaps', value: p1(r[3]) },
        { key: C[1], label: fmt.usd(r[2]) + ' volume', value: p1(r[4]) },
      ]);
    }
    const leave = () => { idx = -1; his.forEach(el => el.setAttribute('visibility', 'hidden')); tip.hide(); };
    bindHover(plot, (px, py) => {
      if (py < m.t || py > m.t + rowH * n) return leave();
      focusRow(Math.floor((py - m.t) / rowH));
    }, leave);
    plot.onkeydown = e => {
      if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
      e.preventDefault();
      focusRow(idx < 0 ? 0 : idx + (e.key === 'ArrowUp' ? -1 : 1));
    };
  }
  onWidth(plot, render);
  root.querySelector('.pamm-foot').after(dataTable(['Trade size', 'Swaps', 'Share of swaps', 'Volume', 'Share of volume'],
    D.rows.map(r => [r[0], fmt.int(r[1]), p1(r[3]), fmt.usdFull(r[2]), p1(r[4])])));
})();
</script>
</figure>
<p>Most swaps trade ETH against USDC or USDT. Stablecoin trades are less frequent but much larger: USDC/USDT accounts for 37% of volume from only 10% of swaps, with an average size of $46,000. ETH pairs average $8,000. WBTC and cbBTC against stablecoins contribute another 7% of volume.</p>
<h2 id="what-comes-next">What comes next</h2>
<p>The numbers point at where the work is.</p>
<ul><li><strong>More venues, and deeper ones.</strong> Volume followed the venues, up and down. If you run a market-making desk, <a href="../announcing-propamm-factory/">PropAMM Factory</a> takes you from nothing to a live venue, and we are happy to help with the listing.</li><li><strong>Cheaper swaps.</strong> Requoting every venue on-chain costs gas, and a venue that does not quote your pair still costs a revert. The deployed router already has <code>swapViaSelectedVenuesV1</code>, which lets an integrator pass only the venues that quote the pair. We will publish the measurements in a follow-up post.</li><li><strong>Larger orders.</strong> We are working on split orders: one order filled across several venues, with the split planned and executed on-chain in the same transaction, so that a large order is not limited by the depth of a single venue.</li></ul>
<p>The contracts and the Rust, TypeScript and Python SDKs are in <a href="https://github.com/lambdaclass/propamm-router-contracts">the repository</a>. If you want to integrate the router, list a venue or run one, reach out to us.</p>
<h2 id="how-we-measured">How we measured</h2>
<ul><li>A swap is a <code>Swapped</code> event emitted by the router at <code>0x4ddf368080cd7946db5b459ad591c350158175e1</code>. Reverted transactions are not counted.</li><li>USD volume is taken from the stablecoin leg of each swap. 67 swaps had no stablecoin leg and count as zero, so volume is a slight undercount.</li><li>A fallback is any swap filled by Uniswap V3, whatever the reason.</li><li>Total PropAMM volume counts every fill at the venue contracts we index since June 3, 2026, through the router or not.</li><li>Days and weeks are UTC, weeks run Monday to Sunday, and weekly charts stop at the last complete week.</li><li>Data through Nov 16, 2026, 22:23 UTC.</li></ul>
