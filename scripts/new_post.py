#!/usr/bin/env python3
"""Create a draft post that already passes scripts/check_content.py.

    python3 scripts/new_post.py "Title of the post" --tags "Cryptography, Rust" \\
        [--author "Name Surname"] [--math] [--image /images/2026/painting.jpg]

Writes content/posts/<slug>.md with `draft = true`. Remove that line to publish.
Tags must be existing topics (run with --list-tags to see them) unless --new-tag
is passed, so the topic pages stay tidy.
"""
import argparse
import datetime
import glob
import os
import re
import sys
import tomllib


def existing_tags():
    tags = {}
    for path in glob.glob("content/posts/*.md"):
        m = re.match(r"\+\+\+\n(.*?)\n\+\+\+", open(path, encoding="utf-8").read(), re.S)
        if not m:
            continue
        for tag in tomllib.loads(m.group(1)).get("taxonomies", {}).get("tag", []):
            tags[tag] = tags.get(tag, 0) + 1
    return tags


def slugify(title):
    return re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-")


def toml_str(s):
    return '"%s"' % s.replace("\\", "\\\\").replace('"', '\\"')


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("title", nargs="?")
    ap.add_argument("--tags", default="", help="comma-separated topics")
    ap.add_argument("--author", action="append", default=[], help="repeat for several authors")
    ap.add_argument("--math", action="store_true", help="the post uses LaTeX ($...$)")
    ap.add_argument("--image", default="", help="cover image path under /images/")
    ap.add_argument("--slug", default="", help="URL slug (default: from the title)")
    ap.add_argument("--new-tag", action="store_true", help="allow topics that do not exist yet")
    ap.add_argument("--list-tags", action="store_true", help="print the existing topics and exit")
    args = ap.parse_args()

    known = existing_tags()
    if args.list_tags:
        for tag, n in sorted(known.items(), key=lambda kv: (-kv[1], kv[0])):
            print("%4d  %s" % (n, tag))
        return
    if not args.title:
        ap.error("a title is required")

    tags = [t.strip() for t in args.tags.split(",") if t.strip()]
    if not tags:
        ap.error("at least one --tags topic is required (see --list-tags)")
    by_lower = {t.lower(): t for t in known}
    tags = [by_lower.get(t.lower(), t) for t in tags]  # match existing capitalisation
    unknown = [t for t in tags if t not in known]
    if unknown and not args.new_tag:
        sys.exit("new_post: unknown topic(s) %s; pick from --list-tags or pass --new-tag" % ", ".join(unknown))

    if args.image and not os.path.isfile(os.path.join("static", args.image.lstrip("/"))):
        sys.exit("new_post: %s not found under static/" % args.image)

    slug = args.slug or slugify(args.title)
    dest = os.path.join("content", "posts", slug + ".md")
    if os.path.exists(dest):
        sys.exit("new_post: %s already exists" % dest)

    lines = [
        "+++",
        "title = %s" % toml_str(args.title),
        "date = %s" % datetime.date.today().isoformat(),
        "path = %s" % toml_str(slug),
        "slug = %s" % toml_str(slug),
        "# One or two plain sentences, under 160 characters, no LaTeX: shown in search results and link previews.",
        'description = ""',
        "draft = true",
        "",
        "[taxonomies]",
        "tag = [%s]" % ", ".join(toml_str(t) for t in tags),
        "",
        "[extra]",
    ]
    if args.author:
        lines.append("authors = [%s]" % ", ".join(toml_str(a) for a in args.author))
    if args.image:
        lines.append("feature_image = %s" % toml_str(args.image))
    lines.append("math = %s" % ("true" if args.math else "false"))
    lines += [
        "+++",
        "",
        "Opening paragraph: what the reader will learn and why it matters.",
        "",
        "## First section",
        "",
        "Sections start at `##`; the title is already the page's heading.",
        "",
    ]
    with open(dest, "w", encoding="utf-8") as f:
        f.write("\n".join(lines))
    print("new_post: wrote %s (draft). Fill in the description, write, then remove `draft = true`." % dest)
    if unknown:
        print("new_post: new topic(s) %s; add an intro for them in data/editorial.toml" % ", ".join(unknown))


if __name__ == "__main__":
    main()
