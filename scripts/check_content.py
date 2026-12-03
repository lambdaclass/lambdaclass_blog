#!/usr/bin/env python3
"""Content checks for blog posts. Run after `zola build` so internal links can
be checked against the generated site:

    python3 scripts/check_content.py [public_dir]

Fails (exit 1) on:
  - LaTeX (a $...$ with a backslash, ^, _ or braces) in a post that does not set `math = true`
    (set `math = false` explicitly if the `$` signs are dollar amounts)
  - a `# ` heading in the post body (the template already renders the title as <h1>)
  - a post without tags
  - images hotlinked from temporary hosts (Google Docs, Medium CDN, Gmail pixels)
  - absolute internal links (/some-post/) that do not exist in the built site
"""
import glob
import os
import re
import sys
import tomllib

PUBLIC = sys.argv[1] if len(sys.argv) > 1 else "public"
TEMP_HOSTS = ("googleusercontent.com", "cdn-images-1.medium.com", "cleardot.gif")
LATEX = re.compile(r"\$\$.+?\$\$|(?<![\\$\w])\$[^$\n]{1,200}?\$(?!\w)", re.S)
CODE = re.compile(r"```.*?```|`[^`\n]*`", re.S)

errors = []
for path in sorted(glob.glob("content/posts/*.md")):
    if path.endswith("_index.md"):
        continue
    raw = open(path, encoding="utf-8").read()
    try:
        _, fm_text, body = raw.split("+++", 2)
        fm = tomllib.loads(fm_text)
    except ValueError as e:
        errors.append(f"{path}: cannot parse front matter ({e})")
        continue
    prose = CODE.sub("", body)

    extra = fm.get("extra", {})
    tex = [m for m in LATEX.findall(prose) if re.search(r"[\\^_{}]", m)]
    if "math" not in extra and tex:
        errors.append(f"{path}: contains LaTeX but [extra] has no `math = true` "
                      "(use `math = false` if the $ signs are prices)")

    desc = fm.get("description", "")
    if any(re.search(r"[\\^_{}]", m) for m in LATEX.findall(desc)):
        errors.append(f"{path}: description contains LaTeX; it is shown as plain text "
                      "(search results, cards, feeds), so write the math out in words")

    if "seo_title" in extra:
        seo_title = extra["seo_title"]
        if not isinstance(seo_title, str) or not seo_title.strip():
            errors.append(f"{path}: [extra] seo_title must be a non-empty string")
        elif len(seo_title) > 60:
            errors.append(f"{path}: [extra] seo_title is {len(seo_title)} characters; keep it to 60 "
                          "so search results show it whole")

    if re.search(r"^# \S", prose, re.M):
        errors.append(f"{path}: body uses a `# ` heading; start sections at `##`")

    if not fm.get("taxonomies", {}).get("tag"):
        errors.append(f"{path}: no tags under [taxonomies]")

    for url in re.findall(r"!\[[^\]]*\]\(([^)\s]+)", body) + re.findall(r'<img[^>]+src="([^"]+)"', body):
        if any(h in url for h in TEMP_HOSTS):
            errors.append(f"{path}: image hotlinked from a temporary host: {url[:80]}")

    if os.path.isdir(PUBLIC):
        for url in re.findall(r"\]\((/[^)\s#?]*)", prose):
            if url.startswith("/images/") or url == "/":
                continue
            target = os.path.join(PUBLIC, url.strip("/"))
            if not (os.path.isfile(target) or os.path.isfile(os.path.join(target, "index.html"))):
                errors.append(f"{path}: broken internal link {url}")

for scss in glob.glob("sass/**/*.scss", recursive=True):
    for n, line in enumerate(open(scss, encoding="utf-8"), 1):
        if any(ord(c) > 127 for c in line):
            errors.append(f"{scss}:{n}: non-ASCII character (Sass then emits a BOM that breaks minification); Sass turns escapes back into the raw character, so use ASCII")

for e in errors:
    print(f"::error::{e}")
if errors:
    sys.exit(1)
print(f"Content checks passed ({len(glob.glob('content/posts/*.md')) - 1} posts).")
