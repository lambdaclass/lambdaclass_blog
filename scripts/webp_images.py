#!/usr/bin/env python3
"""Post-build pass: serve in-article PNG and JPEG images as resized WebP.

For every local <img> in the generated HTML whose source is a PNG or JPEG under
/images/, write WebP copies at 840 and 1680 px wide (never wider than the
original) next to the original in the output directory, and wrap the tag in

    <picture><source type="image/webp" srcset=... sizes=...><img ...></picture>

The <img> keeps the original file as the fallback. An image whose WebP copy is
not clearly smaller than the original is left alone. GIFs (which may be
animated), SVGs and images that already set srcset are skipped.

Article images are at most 52rem wide (the breakout column), so 840 px covers
1x screens and 1680 px covers 2x screens.

Encoded files are cached in .cache/webp, keyed by the source file's contents,
so rebuilds only encode new or changed images. Needs `cwebp` (libwebp).

    python3 scripts/webp_images.py public
"""
import glob
import hashlib
import os
import re
import shutil
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lazy_images import IMG, SITE, SRC, image_size  # noqa: E402

PUBLIC = sys.argv[1] if len(sys.argv) > 1 else "public"
STATIC = "static"
CACHE = os.path.join(".cache", "webp")
WIDTHS = (840, 1680)
QUALITY = "80"
KEEP_IF_BELOW = 0.9  # use WebP only if the largest copy is under 90% of the original
SIZES = "(max-width: 56rem) calc(100vw - 2.5rem), 52rem"
LOCAL = re.compile(r"^(?:%s)?(/images/[^?#]+\.(?:png|jpe?g))$" % re.escape(SITE), re.I)
PICTURE = re.compile(r"<picture\b.*?</picture>", re.I | re.S)


def plan(path):
    """Target widths for one source image, or [] if it can't be read."""
    dims = image_size(path)
    if not dims:
        return []
    width = dims[0]
    return sorted({min(w, width) for w in WIDTHS})


def encode(job):
    """Encode one (source, width) pair into the cache; return the cache path or None."""
    src, digest, width = job
    out = os.path.join(CACHE, "%s-%d-q%s.webp" % (digest, width, QUALITY))
    if not os.path.exists(out):
        tmp = out + ".tmp"
        cmd = ["cwebp", "-quiet", "-q", QUALITY, "-sharp_yuv", "-metadata", "none"]
        if width < (image_size(src) or (0,))[0]:
            cmd += ["-resize", str(width), "0"]
        result = subprocess.run(cmd + [src, "-o", tmp], capture_output=True)
        if result.returncode != 0:
            print("webp_images: cwebp failed on %s: %s" % (src, result.stderr.decode().strip()), file=sys.stderr)
            return None
        os.replace(tmp, out)
    return out


def main():
    if not shutil.which("cwebp"):
        sys.exit("webp_images: cwebp not found (install libwebp)")
    os.makedirs(CACHE, exist_ok=True)

    pages = {}
    sources = {}  # url path -> static file
    for html in glob.glob(os.path.join(PUBLIC, "**", "*.html"), recursive=True):
        text = open(html, encoding="utf-8").read()
        pages[html] = text
        for tag in IMG.findall(text):
            if "srcset=" in tag.lower():
                continue
            m = SRC.search(tag)
            src = m and (m.group(2) or m.group(3) or m.group(4))
            local = src and LOCAL.match(src)
            if local:
                path = os.path.join(STATIC, local.group(1).lstrip("/"))
                if os.path.isfile(path):
                    sources[local.group(1)] = path

    jobs = []
    for url, path in sources.items():
        digest = hashlib.sha1(open(path, "rb").read()).hexdigest()[:20]
        jobs += [(path, digest, w) for w in plan(path)]
    # Identical files share a cache entry: encode each (contents, width) once.
    unique = list({(digest, w): (path, digest, w) for path, digest, w in jobs}.values())
    with ThreadPoolExecutor(max_workers=os.cpu_count() or 4) as pool:
        done = dict(zip([(d, w) for _, d, w in unique], pool.map(encode, unique)))
    encoded = {job: done[(job[1], job[2])] for job in jobs}

    # url -> srcset string, only for images where WebP is clearly smaller.
    srcsets = {}
    saved = 0
    for url, path in sources.items():
        variants = [(job[2], out) for job, out in encoded.items() if job[0] == path]
        if not variants or any(out is None for _, out in variants):
            continue
        largest = max(os.path.getsize(out) for _, out in variants)
        original = os.path.getsize(path)
        if largest >= original * KEEP_IF_BELOW:
            continue
        stem = os.path.splitext(url)[0]
        parts = []
        for width, out in sorted(variants):
            name = "%s-%dw.webp" % (stem, width)
            dest = os.path.join(PUBLIC, name.lstrip("/"))
            os.makedirs(os.path.dirname(dest), exist_ok=True)
            shutil.copyfile(out, dest)
            parts.append("%s %dw" % (name, width))
        srcsets[url] = ", ".join(parts)
        saved += original - largest

    def wrap(m):
        tag = m.group(0)
        if "srcset=" in tag.lower():
            return tag
        s = SRC.search(tag)
        src = s and (s.group(2) or s.group(3) or s.group(4))
        local = src and LOCAL.match(src)
        srcset = local and srcsets.get(local.group(1))
        if not srcset:
            return tag
        return '<picture><source type="image/webp" srcset="%s" sizes="%s">%s</picture>' % (srcset, SIZES, tag)

    changed = 0
    for html, text in pages.items():
        # Leave tags that are already inside a <picture> alone.
        chunks, last, out = PICTURE.finditer(text), 0, []
        for pic in chunks:
            out.append(IMG.sub(wrap, text[last:pic.start()]))
            out.append(pic.group(0))
            last = pic.end()
        out.append(IMG.sub(wrap, text[last:]))
        new = "".join(out)
        if new != text:
            changed += 1
            open(html, "w", encoding="utf-8").write(new)
    print("webp_images: %d of %d images served as WebP (largest copy %.0f MB smaller in total); updated %d pages"
          % (len(srcsets), len(sources), saved / 2**20, changed))


if __name__ == "__main__":
    main()
