// Serves the LambdaClass blog under /blog/ on product domains, so readers stay
// on ethrex.xyz / ethlambda.xyz instead of being sent to blog.lambdaclass.com.
//
//   https://ethrex.xyz/blog/          -> blog.lambdaclass.com/tag/ethrex/
//   https://ethrex.xyz/blog/<path>    -> blog.lambdaclass.com/<path>
//
// Zola emits absolute URLs (base_url), so text responses get links to blog
// pages rewritten to <site>/blog. Static files (styles, scripts, fonts, images)
// keep loading straight from the blog: the address bar doesn't change, and each
// page view costs one Worker request instead of one per file. Canonical and
// og:url keep pointing at the blog so search engines don't index the same post
// on three domains.

import { PRODUCTS, banner, headTags } from "./products.js";

const ORIGIN = "https://blog.lambdaclass.com";
const PREFIX = "/blog";

// Hostname -> tag whose listing becomes that site's /blog/ landing page, and
// the product whose header, footer and colours the blog takes on there.
const SITES = {
  "ethrex.xyz": { tag: "ethrex", product: PRODUCTS.ethrex },
  "ethlambda.xyz": { tag: "ethlambda", product: PRODUCTS.ethlambda },
};

const FORWARDED_HEADERS = ["accept", "accept-language", "if-modified-since", "user-agent"];

function upstreamHeaders(incoming) {
  const out = new Headers();
  for (const name of FORWARDED_HEADERS) {
    const value = incoming.get(name);
    if (value) out.set(name, value);
  }
  return out;
}

// Files served from the blog directly rather than through the Worker. The
// search index is left out: it holds post URLs that need rewriting, and the
// page only loads it once someone opens search.
const STATIC_FILE = /\.(css|js|mjs|map|woff2?|ttf|otf|png|jpe?g|webp|avif|gif|svg|ico|mp4|webm|pdf)$/i;
const isStatic = (path) => STATIC_FILE.test(path) && !/\/search_index\.[^/]*$/.test(path);

// An absolute blog URL; stops where an HTML attribute, JS string or CSS url() ends.
const BLOG_URL = /https:\/\/blog\.lambdaclass\.com(\/[^\s"'<>()\\]*)?/g;

const TEXT_TYPES =/^(text\/|application\/(javascript|json|xml|rss\+xml|atom\+xml))/;

export default {
  async fetch(request) {
    const url = new URL(request.url);
    const site = SITES[url.hostname];

    // Not one of ours, or outside /blog: let the request reach the site as usual.
    if (!site || !(url.pathname === PREFIX || url.pathname.startsWith(PREFIX + "/"))) {
      return fetch(request);
    }
    if (url.pathname === PREFIX) {
      return Response.redirect(`${url.origin}${PREFIX}/${url.search}`, 301);
    }

    const rest = url.pathname.slice(PREFIX.length); // starts with "/"
    const tagPath = `/tag/${site.tag}/`;

    // The tag page *is* /blog/ here; don't serve it under two URLs.
    if (rest === tagPath) {
      return Response.redirect(`${url.origin}${PREFIX}/${url.search}`, 301);
    }

    const upstreamPath = rest === "/" ? tagPath : rest;
    const upstream = await fetch(ORIGIN + upstreamPath + url.search, {
      method: request.method,
      headers: upstreamHeaders(request.headers),
      redirect: "manual",
      cf: { cacheEverything: true, cacheTtl: 300 },
    });

    const siteBlog = url.origin + PREFIX;
    const rewrite = (s) =>
      s.replace(BLOG_URL, (match, path = "/") => {
        const [pathname] = path.split(/[?#]/);
        if (isStatic(pathname)) return match;
        if (pathname === tagPath) return siteBlog + "/" + path.slice(tagPath.length);
        return siteBlog + path;
      });

    const headers = new Headers(upstream.headers);
    const location = headers.get("location");
    if (location) {
      headers.set("location", rewrite(new URL(location, ORIGIN + upstreamPath).href));
    }

    const type = headers.get("content-type") || "";
    if (!TEXT_TYPES.test(type) || request.method === "HEAD" || !upstream.body) {
      return new Response(upstream.body, { status: upstream.status, headers });
    }

    headers.delete("content-length");
    headers.delete("etag");
    const body = rewrite(await upstream.text());
    const response = new Response(body, { status: upstream.status, headers });

    if (!type.startsWith("text/html")) return response;

    const canonical = ORIGIN + upstreamPath;
    return new HTMLRewriter()
      .on('link[rel="canonical"]', { element: (el) => el.setAttribute("href", canonical) })
      .on('meta[property="og:url"]', { element: (el) => el.setAttribute("content", canonical) })
      .on("header.site-header", {
        element: (el) => el.replace(site.product.header + banner(site.product), { html: true }),
      })
      .on("footer.site-footer", { element: (el) => el.replace(site.product.footer, { html: true }) })
      // The minified HTML omits </head>, so <head>'s end can't be targeted.
      .on("meta[charset]", { element: (el) => el.after(headTags(site.product), { html: true }) })
      .transform(response);
  },
};
