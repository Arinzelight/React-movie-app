import { SITE } from "@/config/config";
import { getAllPosts } from "@/lib/blog";
import { GENRES, genrePath } from "@/lib/genres";
import { titlePath } from "@/lib/slug";
import { tmdbSafe } from "@/lib/tmdb";
import { searchFreeFilms } from "@/services/archive";

// Rebuilt at most once a day.
export const revalidate = 86400;

const STATIC_PAGES = [
  { path: "/", priority: 1, changeFrequency: "daily" },
  { path: "/movies", priority: 0.9, changeFrequency: "daily" },
  { path: "/series", priority: 0.9, changeFrequency: "daily" },
  { path: "/free", priority: 0.9, changeFrequency: "weekly" },
  { path: "/blog", priority: 0.8, changeFrequency: "weekly" },
  { path: "/about", priority: 0.3, changeFrequency: "yearly" },
  { path: "/contact", priority: 0.3, changeFrequency: "yearly" },
  { path: "/privacy-policy", priority: 0.2, changeFrequency: "yearly" },
  { path: "/terms", priority: 0.2, changeFrequency: "yearly" },
  { path: "/dmca", priority: 0.2, changeFrequency: "yearly" },
];

const TITLE_SOURCES = [
  ["/trending/movie/week", "movie"],
  ["/trending/tv/week", "tv"],
  ["/movie/popular", "movie"],
  ["/tv/popular", "tv"],
  ["/movie/top_rated", "movie"],
  ["/tv/top_rated", "tv"],
];
const PAGES_PER_SOURCE = 3;

async function titleUrls() {
  const requests = TITLE_SOURCES.flatMap(([path, type]) =>
    Array.from({ length: PAGES_PER_SOURCE }, (_, i) =>
      tmdbSafe(
        path,
        { page: i + 1 },
        { revalidate: 86400 },
        { results: [] },
      ).then((data) =>
        (data.results || []).map((item) =>
          titlePath(type, item.id, item.title || item.name),
        ),
      ),
    ),
  );
  return [...new Set((await Promise.all(requests)).flat())];
}

async function freeFilmUrls() {
  try {
    const pages = await Promise.all(
      [1, 2, 3, 4].map((page) => searchFreeFilms({ page })),
    );
    return pages.flatMap((p) =>
      p.items.map((item) => `/free/${encodeURIComponent(item.identifier)}`),
    );
  } catch {
    return [];
  }
}

export default async function sitemap() {
  const now = new Date();
  const [titles, films, posts] = await Promise.all([
    titleUrls(),
    freeFilmUrls(),
    getAllPosts(),
  ]);

  return [
    ...STATIC_PAGES.map(({ path, priority, changeFrequency }) => ({
      url: `${SITE.url}${path}`,
      lastModified: now,
      changeFrequency,
      priority,
    })),
    ...posts.map((post) => ({
      url: `${SITE.url}/blog/${post.slug}`,
      lastModified: new Date(post.updated || post.date),
      changeFrequency: "monthly",
      priority: 0.8,
    })),
    ...["movie", "tv"].flatMap((type) =>
      GENRES[type].map((genre) => ({
        url: `${SITE.url}${genrePath(type, genre)}`,
        lastModified: now,
        changeFrequency: "daily",
        priority: 0.8,
      })),
    ),
    ...titles.map((path) => ({
      url: `${SITE.url}${path}`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.7,
    })),
    ...films.map((path) => ({
      url: `${SITE.url}${path}`,
      changeFrequency: "monthly",
      priority: 0.6,
    })),
  ];
}
