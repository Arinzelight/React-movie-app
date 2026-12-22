---
title: "How to Write a Post for the Blog (Template)"
description: "A copy-and-edit template showing every feature of the blog: front matter, headings, lists, quotes, images, tables and linked title cards."
date: 2026-12-22
author: "Your Name"
tags: [Guide]
titles:
  - movie/550
  - tv/1396
draft: true
---

This post is a **template**. It is marked `draft: true`, so it only shows up when you run `npm run dev` and is never published. Copy this file, rename it, and replace the text with your own writing.

## 1. Create the file

Add a Markdown file to `content/blog/`. The file name becomes the URL, so use lowercase words separated by dashes:

- `content/blog/best-heist-movies.md` → `/blog/best-heist-movies`
- `content/blog/breaking-bad-review.md` → `/blog/breaking-bad-review`

## 2. Fill in the front matter

The block between the `---` lines at the top of the file controls how the post appears:

| Field | Required | What it does |
| --- | --- | --- |
| `title` | Yes | Headline, browser tab and Google result title |
| `date` | Yes | Publish date, written as `YYYY-MM-DD` |
| `description` | Recommended | The snippet shown in Google and on the blog index (aim for 140–160 characters) |
| `author` | Recommended | Shown under the title; real bylines build trust |
| `tags` | Optional | Topics, e.g. `[Review, Crime]`; used to suggest related posts |
| `titles` | Optional | Movies/shows the post is about, e.g. `movie/550` or `tv/1396` |
| `cover` | Optional | Image URL; if left out, the first title's backdrop is used |
| `updated` | Optional | Date of your last significant edit |
| `draft` | Optional | `true` hides the post on the live site |

The number in `movie/550` is the TMDB id. It's the number at the start of the address on this site's movie page, e.g. `/movie/550-fight-club`.

## 3. Link titles from your post

Every entry in `titles` gets a poster card under the article (see "In this article" below), and the article automatically appears in a **From the blog** section on that movie or show's page. Inside the text you can link to them too, like [Fight Club](/movie/550-fight-club) or [Breaking Bad](/tv/1396-breaking-bad).

## 4. Write something only you could write

Google AdSense rejects sites with "low-value content": pages that repeat what's already everywhere else, or text mass-produced by tools. What gets approved, and what readers return for, is:

> Your own opinion, your own ranking, and your own reasons, written for a real person deciding what to watch tonight.

Ideas that work well:

1. **Reviews** with a clear verdict and who the film is (and isn't) for
2. **Ranked lists**, e.g. "10 Nollywood thrillers worth your weekend", with a paragraph on each pick
3. **Explainers**, e.g. a breakdown of an ending or a watch-order guide for a franchise
4. **Streaming guides** for your country, e.g. what's new on Netflix Nigeria this month

Aim for **800+ words** for reviews and guides, publish regularly (one or two posts a week is plenty), and keep facts accurate.

## 5. Images

Use images you have the rights to. Write them like this:

```markdown
![Description of the image](https://example.com/image.jpg)
```

## 6. Publish

Remove `draft: true` (or set it to `false`), commit, and deploy. The post appears on `/blog`, in the sitemap, and on the pages of every title it mentions.
