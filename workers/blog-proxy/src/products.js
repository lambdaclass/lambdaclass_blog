// Each product's look on its /blog/: copies of the product site's header and
// footer, the product colour palette, and a banner saying these are that
// product's posts from the LambdaClass blog.
//
// The header and footer mirror ethrex-web and ethlambda-web by hand, so update
// them when those sites change; a check in each of those repos comments on
// pull requests that touch their header or footer.
//
// The product stylesheets are not loaded: their global rules (body, a, .wrap,
// .btn, .site-header) would restyle the blog. Every rule here is scoped to the
// element's own class (.ph-*, .pf-*, .pb), and only the product fonts are
// added to the page. The palette works through the blog's own colour tokens
// (--lc-*), so the blog's typography and layout stay as they are. The search
// and theme buttons keep the blog's ids (#search-toggle, #theme-toggle) so the
// blog's scripts drive them, and everything follows the blog's
// <html data-theme>.

const BLOG_URL = "https://blog.lambdaclass.com/";

const SEARCH_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7.5"></circle><line x1="20.5" y1="20.5" x2="16.4" y2="16.4"></line></svg>`;
const SUN_ICON = `<svg class="ph-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"></path></svg>`;
const MOON_ICON = `<svg class="ph-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"></path></svg>`;
const MENU_ICON = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"></path></svg>`;

const searchButton = `<button class="ph-icon" id="search-toggle" type="button" aria-label="Search (Ctrl or Cmd + K)" title="Search">${SEARCH_ICON}</button>`;
const themeButton = `<button class="ph-icon" id="theme-toggle" type="button" aria-label="Switch theme" title="Toggle theme">${SUN_ICON}${MOON_ICON}</button>`;

const ext = ' target="_blank" rel="noopener"';

// Blog colour tokens for one theme, as CSS declarations.
const tokens = (t) =>
  `--lc-bg:${t.bg};--lc-bg-raised:${t.raised};--lc-ink:${t.ink};--lc-ink-soft:${t.soft};` +
  `--lc-meta:${t.meta};--lc-rule:${t.rule};--lc-rule-strong:${t.ruleStrong};` +
  `--lc-code-inline:${t.codeInline};--lc-link:${t.link};--lc-focus:${t.link};--lc-selection:${t.selection}`;

// Screen only: the blog's print styles set their own black-on-white palette.
// html:root[...] outranks the blog's :root[data-theme=...] rules.
const paletteCss = ({ dark, light }) => `
@media screen{
html:root:not([data-theme="light"]){${tokens(dark)}}
html:root[data-theme="light"]{${tokens(light)}}
}`;

const COMMON_CSS = `
.ph a,.pf a{color:inherit;text-decoration:none}
.ph .ph-moon{display:none}
:root[data-theme="light"] .ph .ph-sun{display:none}
:root[data-theme="light"] .ph .ph-moon{display:block}
.pb{border-bottom:1px solid var(--lc-rule);background:var(--lc-bg-raised);color:var(--lc-ink-soft);
  font-family:var(--lc-sans);font-size:.875rem;line-height:1.5}
.pb-inner{max-width:var(--lc-wide);margin:0 auto;padding:.65rem var(--lc-gutter);
  display:flex;flex-wrap:wrap;justify-content:center;gap:.25rem .75rem;text-align:center}
.pb strong{color:var(--lc-ink);font-weight:600}
.pb a{color:var(--lc-link);text-decoration:underline;text-underline-offset:2px;white-space:nowrap}
@media print{.ph,.pf,.pb{display:none}}
`;

// ---------------------------------------------------------------- ethrex ---

const ETHREX_NAV = [
  ["/#validators", "Validators"],
  ["/#install", "Install"],
  ["https://benchmarks.ethrex.xyz", "Benchmarks", true],
  ["/#l2", "L2"],
  ["/#community", "Community"],
  ["/blog/", "Blog"],
  ["https://docs.ethrex.xyz/", "Docs", true],
  ["https://github.com/lambdaclass/ethrex", "GitHub &#8599;", true],
];

const ethrexNav = ETHREX_NAV.map(
  ([href, label, external]) =>
    `<a href="${href}"${external ? ext : ""}${href === "/blog/" ? ' aria-current="page"' : ""}>${label}</a>`,
).join("");

const ETHREX = {
  name: "ethrex",
  fonts:
    "https://fonts.googleapis.com/css2?family=Red+Hat+Display:wght@500;600;800&family=JetBrains+Mono:wght@400&display=swap",
  palette: {
    dark: {
      bg: "#05070a", raised: "#0a0d12", ink: "#ebeef2", soft: "#b8c0cd", meta: "#8893a4",
      rule: "#1f2530", ruleStrong: "#2a323f", codeInline: "#11151c",
      link: "#6cb4ff", selection: "rgba(58,142,255,.28)",
    },
    light: {
      bg: "#f7f8fa", raised: "#ffffff", ink: "#05070a", soft: "#2a323f", meta: "#5a6577",
      rule: "#ebeef2", ruleStrong: "#d8dde5", codeInline: "#f5f7fa",
      link: "#1255bd", selection: "rgba(18,85,189,.16)",
    },
  },
  header: `<header class="ph ph-ethrex">
<a class="ph-brand" href="/" aria-label="ethrex home"><img src="/assets/ethrex-logo.png" alt="" width="202" height="240"><span>ethrex</span></a>
<nav class="ph-nav" aria-label="Primary">${ethrexNav}</nav>
<div class="ph-right">
${searchButton}
${themeButton}
<a class="ph-btn" href="/#install">Run a validator node</a>
<button class="ph-icon ph-menu" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="ph-mobile-nav">${MENU_ICON}</button>
</div>
<nav class="ph-mobile" id="ph-mobile-nav" aria-label="Mobile">${ethrexNav}<a class="ph-btn" href="/#install">Run a validator node</a></nav>
</header>
<script>
(function(){var b=document.querySelector('.ph-menu'),n=document.getElementById('ph-mobile-nav');
if(!b||!n)return;b.addEventListener('click',function(){var o=n.classList.toggle('open');b.setAttribute('aria-expanded',o)});})();
</script>`,
  footer: `<footer class="pf pf-ethrex">
<div class="pf-brand"><img src="/assets/ethrex-logo.png" alt="" width="202" height="240"><span>ethrex</span></div>
<nav aria-label="Footer">
<a href="https://github.com/lambdaclass/ethrex"${ext}>GitHub</a>
<a href="https://docs.ethrex.xyz/"${ext}>Docs</a>
<a href="https://t.me/ethrex_client"${ext}>Telegram</a>
<a href="https://x.com/ethrex_client"${ext}>X</a>
<a href="/blog/">Blog</a>
</nav>
<a class="pf-by" href="https://lambdaclass.com"${ext}>A project by
<img class="pf-dark" src="/assets/lambda-logo-white.png" alt="LambdaClass" width="1001" height="273">
<img class="pf-light" src="/assets/lambda-logo-black.png" alt="LambdaClass" width="1001" height="273">
</a>
</footer>`,
  css: `
.ph-ethrex,.pf-ethrex{--ph-fg1:#ebeef2;--ph-fg2:#b8c0cd;--ph-fg3:#8893a4;--ph-link:#6cb4ff;--ph-b1:#2a323f;--ph-b2:#1f2530;
  --ph-cta:#3a8eff;--ph-cta-fg:#fff;--ph-cta-h:#6cb4ff;--ph-cta-hfg:#05070a;--ph-bg:rgba(11,15,22,.72);--ph-gutter:80px;
  font-family:"Red Hat Display",ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;
  font-size:15px;line-height:1.5;color:var(--ph-fg1);-webkit-font-smoothing:antialiased}
:root[data-theme="light"] .ph-ethrex,:root[data-theme="light"] .pf-ethrex{--ph-fg1:#05070a;--ph-fg2:#2a323f;--ph-fg3:#5a6577;
  --ph-link:#1255bd;--ph-b1:#d8dde5;--ph-b2:#ebeef2;--ph-cta:#1255bd;--ph-cta-h:#1f6fe6;--ph-cta-hfg:#fff;--ph-bg:rgba(247,248,250,.82)}
.ph-ethrex{position:sticky;top:0;z-index:50;display:flex;align-items:center;gap:36px;
  padding:18px var(--ph-gutter);border-bottom:1px solid var(--ph-b2);background:var(--ph-bg);
  -webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px)}
.ph-ethrex .ph-brand{display:flex;align-items:center;gap:10px;color:var(--ph-fg1);font-weight:800;font-size:20px;letter-spacing:-.03em}
.ph-ethrex .ph-brand img{height:40px;width:auto;display:block}
.ph-ethrex .ph-nav{display:flex;gap:26px;font-size:14px;font-weight:500;color:var(--ph-fg2)}
.ph-ethrex .ph-nav a:hover,.ph-ethrex .ph-nav a[aria-current]{color:var(--ph-link)}
.ph-ethrex .ph-right{margin-left:auto;display:flex;align-items:center;gap:16px}
.ph-ethrex .ph-icon{display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;padding:0;
  border:1px solid var(--ph-b1);border-radius:4px;background:transparent;cursor:pointer;color:var(--ph-fg2);
  transition:color 140ms,border-color 140ms}
.ph-ethrex .ph-icon:hover{color:var(--ph-fg1);border-color:#3a8eff}
.ph-ethrex .ph-icon svg{width:16px;height:16px}
.ph-ethrex .ph-btn{display:inline-flex;align-items:center;gap:10px;font-weight:600;font-size:14px;padding:9px 16px;
  border-radius:4px;border:1px solid transparent;white-space:nowrap;background:var(--ph-cta);color:var(--ph-cta-fg);
  transition:background 140ms,color 140ms}
.ph-ethrex .ph-btn:hover{background:var(--ph-cta-h);color:var(--ph-cta-hfg)}
.ph-ethrex .ph-menu{display:none}
.ph-ethrex .ph-mobile{display:none;position:absolute;left:0;right:0;top:100%;flex-direction:column;
  padding:8px var(--ph-gutter) 20px;background:var(--ph-bg);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);
  border-bottom:1px solid var(--ph-b2)}
.ph-ethrex .ph-mobile.open{display:flex}
.ph-ethrex .ph-mobile a{padding:13px 0;font-size:16px;font-weight:500;color:var(--ph-fg1);border-bottom:1px solid var(--ph-b2)}
.ph-ethrex .ph-mobile a[aria-current]{color:var(--ph-link)}
.ph-ethrex .ph-mobile a.ph-btn{margin-top:14px;justify-content:center;border-bottom:0;color:var(--ph-cta-fg)}
.pf-ethrex{display:flex;justify-content:space-between;align-items:center;gap:16px 24px;flex-wrap:wrap;
  padding:24px var(--ph-gutter) 32px;border-top:1px solid var(--ph-b2);
  font-family:"JetBrains Mono",ui-monospace,"SF Mono",Menlo,Consolas,monospace;font-size:12px;color:var(--ph-fg3)}
.pf-ethrex .pf-brand{display:flex;align-items:center;gap:10px;color:var(--ph-fg2)}
.pf-ethrex .pf-brand img{height:24px;width:auto;display:block}
.pf-ethrex nav{display:flex;gap:22px;flex-wrap:wrap}
.pf-ethrex nav a:hover{color:var(--ph-link)}
.pf-ethrex .pf-by{display:flex;align-items:center;gap:8px}
.pf-ethrex .pf-by img{height:14px;width:auto;opacity:.75}
.pf-ethrex .pf-by:hover img{opacity:1}
.pf-ethrex .pf-light{display:none}
:root[data-theme="light"] .pf-ethrex .pf-dark{display:none}
:root[data-theme="light"] .pf-ethrex .pf-light{display:block}
@media (max-width:1180px){.ph-ethrex,.pf-ethrex{--ph-gutter:40px}}
@media (max-width:900px){.ph-ethrex .ph-nav{display:none}.ph-ethrex .ph-menu{display:inline-flex}}
@media (max-width:640px){.ph-ethrex,.pf-ethrex{--ph-gutter:20px}
  .ph-ethrex{gap:16px;padding-top:14px;padding-bottom:14px}
  .ph-ethrex .ph-right{gap:10px}.ph-ethrex .ph-right .ph-btn{display:none}
  .pf-ethrex{flex-direction:column;align-items:center;text-align:center;gap:20px}.pf-ethrex nav{justify-content:center}}
`,
};

// ------------------------------------------------------------- ethlambda ---

const ETHLAMBDA = {
  name: "ethlambda",
  fonts:
    "https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,600;12..96,700&display=swap",
  palette: {
    dark: {
      bg: "#0d1a1f", raised: "#122429", ink: "#e4efed", soft: "#a7c2bf", meta: "#80a09c",
      rule: "#1c363e", ruleStrong: "#27454d", codeInline: "#17313a",
      link: "#7ce87c", selection: "rgba(124,232,124,.22)",
    },
    light: {
      bg: "#f2f5f3", raised: "#e6ece9", ink: "#10201f", soft: "#3b5250", meta: "#566b68",
      rule: "#dbe4e0", ruleStrong: "#cdd9d5", codeInline: "#e6ece9",
      link: "#2b5c66", selection: "rgba(43,92,102,.16)",
    },
  },
  header: `<header class="ph ph-ethlambda">
<div class="ph-wrap ph-bar">
<a class="ph-brand" href="/"><img src="/assets/ethlambda_logo_notext.png" alt="" width="30" height="30">ethlambda</a>
<nav class="ph-nav" aria-label="Sections">
<a href="/#why">Why ethlambda</a><a href="/#run">Get started</a><a href="/#lean">Lean Chain</a><a href="/#media">Media</a><a href="/#resources">Resources</a><a href="/blog/" aria-current="page">Blog</a>
</nav>
<div class="ph-cta">
${searchButton}
${themeButton}
<a class="ph-btn ph-btn-ghost" href="https://github.com/lambdaclass/ethlambda"${ext}>GitHub</a>
<a class="ph-btn ph-btn-eye" href="https://github.com/lambdaclass/ethlambda/releases/latest"${ext}>Download</a>
</div>
</div>
</header>`,
  footer: `<footer class="pf pf-ethlambda">
<div class="pf-wrap pf-foot">
<div>ethlambda is built and maintained by <a class="pf-inline" href="https://lambdaclass.com"${ext}>LambdaClass</a>.</div>
<div class="pf-links">
<a href="https://github.com/lambdaclass/ethlambda/blob/main/LICENSE"${ext}>MIT license</a>
<a href="https://github.com/lambdaclass/ethlambda#security"${ext}>Security</a>
<a href="https://ethrex.xyz"${ext}>ethrex</a>
</div>
</div>
</footer>`,
  css: `
.ph-ethlambda,.pf-ethlambda{font-family:'Bricolage Grotesque',system-ui,sans-serif;line-height:1.55;
  font-optical-sizing:auto;-webkit-font-smoothing:antialiased;background:#0d1a1f}
.ph-ethlambda{color:#e4efed;font-size:16px}
.ph-ethlambda .ph-wrap,.pf-ethlambda .pf-wrap{max-width:1120px;margin:0 auto;padding:0 24px}
.ph-ethlambda .ph-bar{display:flex;align-items:center;gap:28px;height:64px}
.ph-ethlambda .ph-brand{display:flex;align-items:center;gap:10px;font-weight:700;font-size:18px;color:#e4efed}
.ph-ethlambda .ph-brand img{width:30px;height:30px;display:block;image-rendering:pixelated}
.ph-ethlambda .ph-nav{display:flex;gap:4px;margin-left:8px}
.ph-ethlambda .ph-nav a{color:#a7c2bf;font-size:15px;padding:8px 10px;border-radius:5px}
.ph-ethlambda .ph-nav a:hover,.ph-ethlambda .ph-nav a[aria-current]{color:#e4efed;background:#17313a}
.ph-ethlambda .ph-cta{margin-left:auto;display:flex;align-items:center;gap:8px}
.ph-ethlambda .ph-btn{display:inline-flex;align-items:center;gap:8px;font-family:inherit;font-weight:600;font-size:14px;
  padding:9px 14px;border-radius:6px;border:1px solid transparent;line-height:1;cursor:pointer}
.ph-ethlambda .ph-btn-eye{background:#e8433a;color:#fff;border-color:#e8433a}
.ph-ethlambda .ph-btn-eye:hover{background:#b92f27;border-color:#b92f27}
.ph-ethlambda .ph-btn-ghost{color:#e4efed;border-color:#27454d;background:transparent}
.ph-ethlambda .ph-btn-ghost:hover{border-color:#6f8d8a}
.ph-ethlambda .ph-icon{display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;padding:0;
  border:1px solid #27454d;border-radius:6px;background:transparent;cursor:pointer;color:#a7c2bf}
.ph-ethlambda .ph-icon:hover{color:#e4efed;border-color:#6f8d8a}
.ph-ethlambda .ph-icon svg{width:16px;height:16px}
.pf-ethlambda{color:#a7c2bf;padding:32px 0 40px;border-top:1px solid #27454d}
.pf-ethlambda .pf-foot{display:flex;justify-content:space-between;align-items:center;gap:20px;flex-wrap:wrap;font-size:14px}
.pf-ethlambda a{color:#a7c2bf}
.pf-ethlambda a.pf-inline{text-decoration:underline}
.pf-ethlambda .pf-links{display:flex;gap:18px;flex-wrap:wrap}
@media (max-width:960px){.ph-ethlambda .ph-nav{display:none}}
@media (max-width:560px){.ph-ethlambda .ph-wrap,.pf-ethlambda .pf-wrap{padding:0 18px}.ph-ethlambda .ph-btn-ghost{display:none}}
`,
};

export const PRODUCTS = { ethrex: ETHREX, ethlambda: ETHLAMBDA };

// Tags to insert into <head>: product fonts and every style above.
export function headTags(product) {
  return (
    `<link rel="preconnect" href="https://fonts.googleapis.com">` +
    `<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>` +
    `<link rel="stylesheet" href="${product.fonts}">` +
    `<style>${COMMON_CSS}${paletteCss(product.palette)}${product.css}</style>`
  );
}

// Shown under the header: these are the product's posts, from a larger blog.
export function banner(product) {
  return `<div class="pb"><div class="pb-inner"><span>You're reading the <strong>${product.name}</strong> posts from the LambdaClass blog.</span><a href="${BLOG_URL}">See every LambdaClass post &rarr;</a></div></div>`;
}
