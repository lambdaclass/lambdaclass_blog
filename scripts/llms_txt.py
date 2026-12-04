#!/usr/bin/env python3
"""Write <public>/llms.txt (https://llmstxt.org): a short Markdown map of the blog
for AI search and coding tools, built from data/editorial.toml and post front
matter so it never drifts from the site.

    python3 scripts/llms_txt.py public
"""
import glob
import os
import re
import sys
import tomllib

PUBLIC = sys.argv[1] if len(sys.argv) > 1 else "public"
SITE = "https://blog.lambdaclass.com"


def front_matter(path):
    text = open(path, encoding="utf-8").read()
    m = re.match(r"\+\+\+\n(.*?)\n\+\+\+", text, re.S)
    return tomllib.loads(m.group(1)) if m else {}


def slugify(name):
    return re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")


def main():
    ed = tomllib.load(open("data/editorial.toml", "rb"))
    posts, tag_names, tag_counts = {}, {}, {}
    for path in glob.glob("content/posts/*.md"):
        if path.endswith("_index.md"):
            continue
        fm = front_matter(path)
        if fm.get("draft"):
            continue
        posts[os.path.relpath(path, "content")] = fm
        for tag in fm.get("taxonomies", {}).get("tag", []):
            tag_names[slugify(tag)] = tag
            tag_counts[slugify(tag)] = tag_counts.get(slugify(tag), 0) + 1

    def link(ref):
        fm = posts[ref]
        url = "%s/%s/" % (SITE, fm.get("path") or fm.get("slug") or os.path.splitext(os.path.basename(ref))[0])
        desc = (fm.get("description") or "").strip()
        return "- [%s](%s)%s" % (fm["title"], url, ": " + desc if desc else "")

    out = [
        "# LambdaClass Blog",
        "",
        "> Engineering and research writing from LambdaClass: zero-knowledge proofs, "
        "Ethereum clients (ethrex, ethlambda), cryptography and post-quantum security, "
        "Rust, formal verification, distributed systems and programming languages. "
        "%d articles since 2014." % len(posts),
        "",
        "Every article is plain HTML at its URL, with a Markdown copy at <URL>index.md "
        "(for example %s/a-sharper-look-at-fri/index.md). Full-text feeds: "
        "%s/rss.xml and %s/atom.xml; each topic also has its own feed at /tag/<topic>/rss.xml." % (SITE, SITE, SITE),
        "",
        "## Start here",
        "",
        "- [Start here](%s/start-here/): curated reading paths, in order" % SITE,
        "- [Topics](%s/tag/): all topics" % SITE,
        "- [All articles](%s/posts/): every article, by year" % SITE,
        "",
    ]
    for path in ed.get("paths", []):
        out += ["## Reading path: %s" % path["title"], "", path.get("blurb", ""), ""]
        out += [link(ref) for ref in path["posts"] if ref in posts]
        out.append("")

    out += ["## Topics", ""]
    for slug, topic in ed.get("topics", {}).items():
        name = tag_names.get(slug, slug)
        out.append("- [%s](%s/tag/%s/): %d articles. %s" % (name, SITE, slug, tag_counts.get(slug, 0), topic.get("intro", "")))
    out.append("")

    out += ["## Open-source projects", ""]
    for project in ed.get("projects", []):
        out.append("- [%s](%s): %s" % (project["name"], project["url"], project.get("description", "")))
    out.append("")

    with open(os.path.join(PUBLIC, "llms.txt"), "w", encoding="utf-8") as f:
        f.write("\n".join(out))
    print("llms_txt: wrote %s/llms.txt (%d lines)" % (PUBLIC, len(out)))


if __name__ == "__main__":
    main()
