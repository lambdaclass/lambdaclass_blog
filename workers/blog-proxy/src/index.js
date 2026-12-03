// Serves the LambdaClass blog under /blog/ on product domains, so readers stay
// on ethrex.xyz / ethlambda.xyz instead of being sent to blog.lambdaclass.com.
//
//   https://ethrex.xyz/blog/          -> blog.lambdaclass.com/tag/ethrex/
//   https://ethrex.xyz/blog/<path>    -> blog.lambdaclass.com/<path>
//
// Zola emits absolute URLs (base_url), so text responses get the blog origin
// rewritten to <site>/blog. Canonical and og:url keep pointing at the blog so
// search engines don't index the same post on three domains.

const ORIGIN = "https://blog.lambdaclass.com";
const PREFIX = "/blog";

// Hostname -> tag whose listing becomes that site's /blog/ landing page.
const SITES = {
  "ethrex.xyz": "ethrex",
  "ethlambda.xyz": "ethlambda",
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

const TEXT_TYPES =/^(text\/|application\/(javascript|json|xml|rss\+xml|atom\+xml))/;

export default {
  async fetch(request) {
    const url = new URL(request.url);
    const tag = SITES[url.hostname];

    // Not one of ours, or outside /blog: let the request reach the site as usual.
    if (!tag || !(url.pathname === PREFIX || url.pathname.startsWith(PREFIX + "/"))) {
      return fetch(request);
    }
    if (url.pathname === PREFIX) {
      return Response.redirect(`${url.origin}${PREFIX}/${url.search}`, 301);
    }

    const rest = url.pathname.slice(PREFIX.length); // starts with "/"
    const tagPath = `/tag/${tag}/`;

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
      s
        .replaceAll(`${ORIGIN}${tagPath}`, `${siteBlog}/`)
        .replaceAll(ORIGIN, siteBlog);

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
      .transform(response);
  },
};
