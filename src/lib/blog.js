import "server-only";
import fs from "node:fs/promises";
import path from "node:path";
import { cache } from "react";
import { Marked } from "marked";
import YAML from "yaml";

/**
 * Blog posts are Markdown files in /content/blog. The file name is the URL
 * slug: content/blog/best-heist-movies.md -> /blog/best-heist-movies.
 *
 * Front matter fields:
 *   title (required), description, date (YYYY-MM-DD, required), updated,
 *   author, cover (image URL), coverAlt, tags: [..],
 *   titles: ["movie/550", "tv/1396"]  -> linked title cards + cross-links
 *   draft: true                        -> only visible in `npm run dev`
 */
const BLOG_DIR = path.join(process.cwd(), "content", "blog");
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const TITLE_REF = /^(movie|tv)\/(\d{1,10})$/;
const SHOW_DRAFTS = process.env.NODE_ENV !== "production";

const attr = (value = "") =>
  String(value).replace(/&(?!(?:[a-z]+|#\d+|#x[0-9a-f]+);)/gi, "&amp;").replace(/"/g, "&quot;");

// Posts are written by the site owner and committed to the repo, so their
// Markdown (including any inline HTML) is trusted.
const markdown = new Marked({ gfm: true });
markdown.use({
  renderer: {
    // Open external links in a new tab; keep internal links in the app.
    link({ href, title, tokens }) {
      const text = this.parser.parseInline(tokens);
      const external = /^https?:\/\//i.test(href);
      const attrs = [
        `href="${attr(href)}"`,
        title ? `title="${attr(title)}"` : "",
        external ? 'target="_blank" rel="noopener noreferrer"' : "",
      ]
        .filter(Boolean)
        .join(" ");
      return `<a ${attrs}>${text}</a>`;
    },
    image({ href, title, text }) {
      const titleAttr = title ? ` title="${attr(title)}"` : "";
      return `<img src="${attr(href)}" alt="${attr(text)}"${titleAttr} loading="lazy" />`;
    },
  },
});

function parseFile(raw, slug) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(raw);
  if (!match) throw new Error(`content/blog/${slug}.md: missing front matter`);
  const data = YAML.parse(match[1]) || {};
  const body = match[2].trim();

  if (!data.title) throw new Error(`content/blog/${slug}.md: "title" is required`);
  const date = data.date instanceof Date ? data.date.toISOString().slice(0, 10) : String(data.date || "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new Error(`content/blog/${slug}.md: "date" must be YYYY-MM-DD`);
  }
  const updated = data.updated instanceof Date ? data.updated.toISOString().slice(0, 10) : data.updated || null;

  const titles = [].concat(data.titles || []).map(String);
  titles.forEach((ref) => {
    if (!TITLE_REF.test(ref)) {
      throw new Error(`content/blog/${slug}.md: bad titles entry "${ref}" (use movie/123 or tv/123)`);
    }
  });

  const words = body.split(/\s+/).filter(Boolean).length;
  const plain = body
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[#>*_`~-]/g, "")
    .replace(/\s+/g, " ")
    .trim();

  return {
    slug,
    title: String(data.title),
    description: data.description ? String(data.description) : plain.slice(0, 160),
    date,
    updated,
    author: data.author ? String(data.author) : null,
    cover: data.cover ? String(data.cover) : null,
    coverAlt: data.coverAlt ? String(data.coverAlt) : String(data.title),
    tags: [].concat(data.tags || []).map(String),
    titles,
    draft: Boolean(data.draft),
    words,
    readingMinutes: Math.max(1, Math.round(words / 220)),
    body,
  };
}

const readAll = cache(async () => {
  let files = [];
  try {
    files = await fs.readdir(BLOG_DIR);
  } catch {
    return [];
  }
  const posts = await Promise.all(
    files
      .filter((f) => f.endsWith(".md"))
      .map(async (file) => {
        const slug = file.replace(/\.md$/, "");
        if (!SLUG.test(slug)) {
          throw new Error(`content/blog/${file}: file names must be lowercase-words-with-dashes`);
        }
        return parseFile(await fs.readFile(path.join(BLOG_DIR, file), "utf8"), slug);
      })
  );
  return posts
    .filter((p) => SHOW_DRAFTS || !p.draft)
    .sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));
});

/** All published posts, newest first (no body). */
export async function getAllPosts() {
  return (await readAll()).map(({ body, ...meta }) => meta);
}

/** One post with rendered HTML, or null. */
export async function getPost(slug) {
  if (!SLUG.test(String(slug))) return null;
  const post = (await readAll()).find((p) => p.slug === slug);
  if (!post) return null;
  const { body, ...meta } = post;
  return { ...meta, html: await markdown.parse(body) };
}

/** Posts that list `${mediaType}/${id}` in their `titles`. */
export async function getPostsForTitle(mediaType, id) {
  const ref = `${mediaType}/${id}`;
  return (await getAllPosts()).filter((p) => p.titles.includes(ref));
}

export const formatPostDate = (date) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
