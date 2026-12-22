import "server-only";

const TMDB_BASE = "https://api.themoviedb.org/3";

export class TmdbError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

/**
 * Server-side TMDB request. The API key is read from TMDB_API_KEY and never
 * reaches the browser. Responses are cached by Next.js for `revalidate` seconds.
 * Returns null on 404 so pages can call notFound().
 */
export async function tmdb(path, params = {}, { revalidate = 3600 } = {}) {
  const apiKey = process.env.TMDB_API_KEY;
  if (!apiKey) throw new TmdbError(500, "TMDB_API_KEY is not set");

  const url = new URL(`${TMDB_BASE}${path}`);
  url.searchParams.set("api_key", apiKey);
  url.searchParams.set("language", "en-US");
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.set(key, String(value));
    }
  });

  const res = await fetch(url, { next: { revalidate } });
  if (res.status === 404) return null;
  if (!res.ok) throw new TmdbError(res.status, `TMDB ${res.status} for ${path}`);
  return res.json();
}

/** Like tmdb(), but resolves to `fallback` instead of throwing. */
export async function tmdbSafe(path, params, options, fallback = null) {
  try {
    return (await tmdb(path, params, options)) ?? fallback;
  } catch (err) {
    console.error(err.message);
    return fallback;
  }
}
