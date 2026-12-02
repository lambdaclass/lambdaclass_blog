#!/usr/bin/env python3
"""Post-build pass over the generated site: give every <img> that does not set
its own loading behaviour `loading="lazy" decoding="async"`, and add width/height
for local images so the layout does not shift while they load.

Zola's own `lazy_async_image` option is not used because in Zola 0.22 it breaks
heading ids after the first image in a post.

    python3 scripts/lazy_images.py public
"""
import glob
import os
import re
import struct
import sys

PUBLIC = "public"
STATIC = "static"
SITE = "https://blog.lambdaclass.com"
IMG = re.compile(r"<img\b[^>]*>", re.I)
SRC = re.compile(r"""\bsrc=("([^"]*)"|'([^']*)'|([^\s>]+))""", re.I)
_dims = {}


def image_size(path):
    """(width, height) from the file header for PNG, GIF, JPEG and WebP, else None."""
    try:
        with open(path, "rb") as f:
            head = f.read(32)
            if head[:8] == b"\x89PNG\r\n\x1a\n":
                return struct.unpack(">II", head[16:24])
            if head[:6] in (b"GIF87a", b"GIF89a"):
                return struct.unpack("<HH", head[6:10])
            if head[:4] == b"RIFF" and head[8:12] == b"WEBP":
                kind = head[12:16]
                if kind == b"VP8 ":
                    w, h = struct.unpack("<HH", head[26:30])
                    return w & 0x3FFF, h & 0x3FFF
                if kind == b"VP8L":
                    b = head[21:25]
                    return 1 + (((b[1] & 0x3F) << 8) | b[0]), 1 + (((b[3] & 0xF) << 10) | (b[2] << 2) | ((b[1] & 0xC0) >> 6))
                if kind == b"VP8X":
                    return 1 + int.from_bytes(head[24:27], "little"), 1 + int.from_bytes(head[27:30], "little")
            if head[:2] == b"\xff\xd8":
                f.seek(2)
                while True:
                    marker = f.read(2)
                    if len(marker) < 2 or marker[0] != 0xFF:
                        return None
                    if marker[1] in (0xD8, 0x01) or 0xD0 <= marker[1] <= 0xD7:
                        continue
                    (length,) = struct.unpack(">H", f.read(2))
                    if 0xC0 <= marker[1] <= 0xCF and marker[1] not in (0xC4, 0xC8, 0xCC):
                        h, w = struct.unpack(">xHH", f.read(5))
                        return w, h
                    f.seek(length - 2, 1)
    except (OSError, struct.error):
        return None
    return None


def local_file(src):
    if src.startswith(SITE):
        src = src[len(SITE):]
    if not src.startswith("/") or src.startswith("//"):
        return None
    path = src.split("?")[0].split("#")[0]
    for root in (STATIC, PUBLIC):
        candidate = os.path.join(root, path.lstrip("/"))
        if os.path.isfile(candidate):
            return candidate
    return None


def fix(tag):
    lower = tag.lower()
    add = []
    if "loading=" not in lower and "fetchpriority=" not in lower:
        add.append('loading="lazy"')
    if "decoding=" not in lower:
        add.append('decoding="async"')
    if "width=" not in lower and "height=" not in lower:
        m = SRC.search(tag)
        src = m and (m.group(2) or m.group(3) or m.group(4))
        path = src and local_file(src)
        if path:
            if path not in _dims:
                _dims[path] = image_size(path)
            if _dims[path]:
                add.append('width="%d" height="%d"' % _dims[path])
    if not add:
        return tag
    end = -2 if tag.endswith("/>") else -1
    return tag[:end].rstrip() + " " + " ".join(add) + tag[end:]


def main():
    global PUBLIC
    PUBLIC = sys.argv[1] if len(sys.argv) > 1 else "public"
    pages = changed = 0
    for html in glob.glob(os.path.join(PUBLIC, "**", "*.html"), recursive=True):
        text = open(html, encoding="utf-8").read()
        new = IMG.sub(lambda m: fix(m.group(0)), text)
        pages += 1
        if new != text:
            changed += 1
            open(html, "w", encoding="utf-8").write(new)
    print(f"lazy_images: updated {changed} of {pages} pages")


if __name__ == "__main__":
    main()
