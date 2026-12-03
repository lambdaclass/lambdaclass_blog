#!/usr/bin/env python3
"""Write redirect stubs for URLs the old Ghost blog served, so links to them
keep working:

    /<post>/amp/          -> /<post>/            (Ghost AMP pages)
    /page/N/              -> /posts/page/N/      (Ghost home pagination)
    /author/<name>/...    -> /posts/             (Ghost author archives)

The stubs match the ones in static/tag/: a noindex page with a canonical and an
instant meta refresh, which search engines treat as a redirect. GitHub Pages
cannot send real 301s; a Cloudflare redirect rule would replace these.

    python3 scripts/legacy_redirects.py public
"""
import glob
import os
import re
import sys
import tomllib

PUBLIC = sys.argv[1] if len(sys.argv) > 1 else "public"
SITE = "https://blog.lambdaclass.com"

# Ghost author slugs seen in the Internet Archive, and how deep their archives went.
GHOST_AUTHORS = ["not", "lambdaclass", "ghost"]
GHOST_PAGES = 10

STUB = """<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Moved</title>
<link rel="canonical" href="{url}"><meta name="robots" content="noindex">
<meta http-equiv="refresh" content="0; url={url}"></head>
<body><a href="{url}">This page moved here.</a></body></html>
"""


def front_matter(path):
    text = open(path, encoding="utf-8").read()
    m = re.match(r"\+\+\+\n(.*?)\n\+\+\+", text, re.S)
    return tomllib.loads(m.group(1)) if m else {}


def write_stub(path, target):
    """Write a stub at /<path>/ pointing at /<target>; never overwrite a real page."""
    out = os.path.join(PUBLIC, path.strip("/"), "index.html")
    if os.path.exists(out) and "<title>Moved</title>" not in open(out, encoding="utf-8").read():
        return 0
    os.makedirs(os.path.dirname(out), exist_ok=True)
    with open(out, "w", encoding="utf-8") as f:
        f.write(STUB.format(url=SITE + target))
    return 1


def built(path):
    return os.path.exists(os.path.join(PUBLIC, path.strip("/"), "index.html"))


def main():
    n = 0
    for md in glob.glob("content/posts/*.md"):
        fm = front_matter(md)
        if fm.get("draft") or not fm.get("path"):
            continue
        slug = fm["path"].strip("/")
        if built(slug):
            n += write_stub(f"{slug}/amp", f"/{slug}/")

    for i in range(2, GHOST_PAGES + 1):
        target = f"/posts/page/{i}/" if built(f"posts/page/{i}") else "/posts/"
        n += write_stub(f"page/{i}", target)

    for author in GHOST_AUTHORS:
        n += write_stub(f"author/{author}", "/posts/")
        for i in range(2, GHOST_PAGES + 1):
            n += write_stub(f"author/{author}/page/{i}", "/posts/")

    print(f"legacy_redirects: wrote {n} stubs")


if __name__ == "__main__":
    main()
