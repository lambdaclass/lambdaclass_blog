# LambdaClass Blog

Source for [blog.lambdaclass.com](https://blog.lambdaclass.com). This repo holds every post and image on the blog.

## How it works

The blog is a static site built with [Zola](https://www.getzola.org/). Every post is a Markdown file, and every image is a file in the repo. Nothing is stored in a database or CMS.

```
content/posts/        one .md file per post
static/images/        images, served at /images/...
templates/            HTML templates (Tera)
sass/                 styles
config.toml           site configuration
```

The publishing flow:

1. You open a pull request that adds a post.
2. The **Check Zola Build** workflow builds the site and checks the post (see [What CI checks](#what-ci-checks)).
3. A maintainer reviews and merges the PR into `main`.
4. The **Deploy to GitHub Pages** workflow builds the site and publishes it. This usually takes a few minutes.
5. The deploy also updates the [RSS feed](https://blog.lambdaclass.com/rss.xml). [Buttondown](https://buttondown.com/feeds) reads that feed and emails the new post to subscribers ([how RSS-to-email works](https://docs.buttondown.com/rss-to-email)).

**Merging to `main` publishes the post and emails every subscriber.** Merge only when the post is final.

## Running the blog locally

You need [Nix](https://nixos.org/download.html), or [Zola](https://www.getzola.org/documentation/getting-started/installation/) installed directly.

```bash
make dev     # live-reloading server at http://127.0.0.1:1111
make build   # production build into public/
```

Without Nix, run `zola serve` and `zola build` instead.

## Writing a new post

### 1. Create a branch

```bash
git checkout main && git pull
git checkout -b post/my-post-title
```

### 2. Create the post file

Add `content/posts/my-post-title.md`. The file name should be the post's slug: lowercase words joined with hyphens.

Start the file with this frontmatter:

```toml
+++
title = "My Post Title"
date = 2026-12-01
path = "my-post-title"
slug = "my-post-title"
description = "A short abstract of the post, at least 100 characters. It is the excerpt subscribers see in the email, and its start is used in link previews and search results."

[taxonomies]
tag = ["ethereum", "cryptography"]

[extra]
authors = ["LambdaClass"]
feature_image = "/images/2026/my-post-title/cover.jpg"
math = false
+++

Your post starts here, in Markdown.
```

| Field | Required | Notes |
|---|---|---|
| `title` | yes | Shown as the post heading and in previews. |
| `date` | yes | Publication date, `YYYY-MM-DD`. Posts are sorted by it. |
| `path` | yes | The URL: `blog.lambdaclass.com/<path>/`. Use the same value as the file name. Without it the post would land under `/posts/`, unlike every other post. |
| `slug` | yes | Same value as `path`. |
| `description` | yes | Plain-text abstract, at least 100 characters (CI checks it). It is the RSS `<description>`, which Buttondown sends as the email excerpt, so write it for subscribers: no LaTeX, no HTML. Link previews and search results use its first ~160 characters. |
| `seo_title` | no | Under `[extra]`. A shorter title, at most 60 characters, for the browser tab and search results when `title` is longer than 60. The post heading still shows `title`. |
| `tag` | recommended | Reuse existing tags (see below). |
| `authors` | yes | List of names, e.g. `["Jane Doe", "John Roe"]`. |
| `feature_image` | recommended | Cover image at the top of the post, on the home page and in link previews. If it is missing, a default LambdaClass image is used for previews. |
| `math` | no | Set to `true` to render LaTeX math (see [Math](#math)). |

#### Tags

Reuse an existing tag whenever one fits, and write it exactly as it already appears. Tags that differ only in casing (`Ethereum` vs `ethereum`) fail CI. To list the tags in use:

```bash
grep -h '^tag = ' content/posts/*.md | grep -o '"[^"]*"' | sort | uniq -c | sort -rn
```

### 3. Add images

Put the images for a post in their own folder, named after the post, under the current year:

```
static/images/2026/my-post-title/
├── cover.jpg          ← feature_image
├── architecture.png
└── benchmark.png
```

Anything in `static/` is served from the site root, so `static/images/2026/my-post-title/architecture.png` becomes `/images/2026/my-post-title/architecture.png`. Reference images with that absolute path, starting with `/images/`:

```markdown
![Architecture of the system](/images/2026/my-post-title/architecture.png)
```

Image guidelines:

- **Always start the path with `/images/`.** Relative paths (`images/foo.png`, `../foo.png`) break and fail CI.
- **Use simple file names**: lowercase, hyphens, no spaces. Rename `Screenshot 2026-12-01 at 10.43.57 AM.png` to something like `sync-times.png`.
- **Keep files small.** Everything is committed to git forever, so resize screenshots to the width they are shown at (about 1600px is plenty) and export photos and paintings as JPG. Try to stay under 1 MB per image.
- **Write a useful alt text** inside `![...]`. It is read by screen readers and shown if the image fails to load.
- **Cover image:** by convention it is a classical or Renaissance painting in the public domain. Pick one that hasn't been used yet; you can check with `grep -h feature_image content/posts/*.md`, or ask Claude to suggest one.
- External images (`https://...`) work, but prefer committing a copy so the post doesn't break if the other site goes down.

You will see `static/images/fit/`, `max/`, `external/` and dated folders like `2023/05/`. Those come from the blog's old Ghost platform. Don't add new files there.

### 4. Write the content

Regular Markdown works: headings, lists, links, tables, code blocks with syntax highlighting, and footnotes (`[^1]`). Raw HTML is also allowed when you need something Markdown can't do.

#### Math

With `math = true` in `[extra]`, LaTeX is rendered with KaTeX:

- Inline: `$E = mc^2$`
- Display: `$$\sum_{i=1}^n i = \frac{n(n+1)}{2}$$`

If an expression doesn't render, escape underscores or braces that Markdown is interpreting (for example `\\{` instead of `\{`).

### 5. Preview it

Run `make dev`, open `http://127.0.0.1:1111/my-post-title/` and check that every image loads, the math renders and the links work. The server reloads as you edit.

### 6. Open a pull request

```bash
git add content/posts/my-post-title.md static/images/2026/my-post-title/
git commit -m "Add post: My Post Title"
git push -u origin post/my-post-title
```

Commits to this repo must be [signed](https://docs.github.com/en/authentication/managing-commit-signatures/signing-commits).

Open the PR against `main` and ask for a review. Once CI passes and the PR is approved, a maintainer merges it, and the post goes live a few minutes later.

## What CI checks

Every PR to `main` runs the **Check Zola Build** workflow, which fails if:

- the site doesn't build (broken frontmatter, bad shortcode, invalid TOML, etc.);
- a post has no `+++` TOML frontmatter;
- two tags differ only in casing;
- a post changed in the PR points to an image (or `feature_image`) that doesn't exist under `static/`.

## Who can merge

Anyone in the organization can open a pull request. Merging into `main` publishes the post and emails subscribers, so only people with the **Maintain** or **Admin** role on this repo can merge, and every PR needs an approving review first. Direct pushes and force pushes to `main` are blocked; only org admins can skip these rules.

## Fixing or updating a published post

Edit the post's `.md` file and open a PR like any other change. Don't change `path` or `slug` of a published post, because that breaks every existing link to it. Subscribers are only emailed when a new post appears in the feed, not when an existing one is edited.
