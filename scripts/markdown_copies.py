#!/usr/bin/env python3
"""Post-build pass: write a Markdown copy of every article next to its HTML, at
<post>/index.md, for AI tools and for anyone who wants the plain text.

The copy is the post's own Markdown with a short header (title, authors, date,
canonical URL). Internal links (@/posts/x.md and /path) become absolute URLs,
and shortcodes (interactive figures) become a link to the web version.

    python3 scripts/markdown_copies.py public
"""
import glob
import os
import re
import sys
import tomllib

PUBLIC = sys.argv[1] if len(sys.argv) > 1 else "public"
SITE = "https://blog.lambdaclass.com"
FENCE = re.compile(r"^(```|~~~)")
SHORTCODE = re.compile(r"^\s*\{\{\s*\w+\(.*\)\s*\}\}\s*$")
AT_LINK = re.compile(r"@/([^)\s#\"']+\.md)(#[^)\s\"']*)?")
ROOT_LINK = re.compile(r"(\]\(|\b(?:src|href)=[\"'])/(?!/)")


def split(path):
    raw = open(path, encoding="utf-8").read()
    m = re.match(r"\+\+\+\n(.*?)\n\+\+\+\n?", raw, re.S)
    return (tomllib.loads(m.group(1)), raw[m.end():]) if m else ({}, raw)


def main():
    posts = {}
    for path in glob.glob("content/posts/*.md"):
        if path.endswith("_index.md"):
            continue
        fm, body = split(path)
        if fm.get("draft"):
            continue
        slug = fm.get("path") or fm.get("slug") or os.path.splitext(os.path.basename(path))[0]
        posts[os.path.relpath(path, "content")] = (fm, body, slug.strip("/"))
    urls = {ref: "%s/%s/" % (SITE, slug) for ref, (_, _, slug) in posts.items()}

    def at_link(m):
        url = urls.get(m.group(1))
        return (url + (m.group(2) or "")) if url else m.group(0)

    written = 0
    for ref, (fm, body, slug) in posts.items():
        url = urls[ref]
        lines, in_code = [], False
        for line in body.splitlines():
            if FENCE.match(line.lstrip()):
                in_code = not in_code
            elif not in_code:
                if SHORTCODE.match(line):
                    line = "*[Interactive figure: see it at %s]*" % url
                else:
                    line = ROOT_LINK.sub(lambda m: m.group(1) + SITE + "/", AT_LINK.sub(at_link, line))
            lines.append(line)

        authors = fm.get("extra", {}).get("authors") or ["LambdaClass"]
        date = fm.get("date")
        header = ["# " + fm["title"], ""]
        meta = [", ".join(authors)]
        if date:
            meta.append(date.strftime("%B %-d, %Y") if hasattr(date, "strftime") else str(date))
        meta.append(url)
        header += [" · ".join(meta), ""]
        if fm.get("description"):
            header += ["> " + fm["description"].strip(), ""]

        dest = os.path.join(PUBLIC, slug, "index.md")
        if not os.path.isdir(os.path.dirname(dest)):
            continue  # the HTML page does not exist; nothing to sit next to
        with open(dest, "w", encoding="utf-8") as f:
            f.write("\n".join(header) + "\n" + "\n".join(lines).strip() + "\n")
        written += 1
    print("markdown_copies: wrote %d Markdown copies" % written)


if __name__ == "__main__":
    main()
