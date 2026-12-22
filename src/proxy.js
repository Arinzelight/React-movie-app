import { NextResponse } from "next/server";
import { genreById, genrePath } from "@/lib/genres";
import { idSlug, parseIdParam } from "@/lib/slug";
import { isArchiveId, isTakenDown } from "@/services/archive";

/**
 * Runs before detail pages render, so search engines get real status codes
 * (a redirect or 404 from inside a streamed page can't change the status).
 *
 *   /tv/125988            -> 301 /tv/125988-silo   (canonical readable URL)
 *   /tv/125988-old-name   -> 301 /tv/125988-silo
 *   /tv/999999999         -> 404                   (unknown title)
 *   /free/no_such_item    -> 404
 *   /movies?genre=27      -> 301 /movies/genre/horror
 */

const TTL_MS = 24 * 60 * 60 * 1000;
const MAX_ENTRIES = 5000;
// Per server instance; external lookups only happen on a cache miss.
const cache = new Map();

async function cached(key, load) {
  const hit = cache.get(key);
  if (hit && hit.expires > Date.now()) return hit.value;
  const value = await load();
  if (value !== undefined) {
    if (cache.size >= MAX_ENTRIES) cache.delete(cache.keys().next().value);
    cache.set(key, { value, expires: Date.now() + TTL_MS });
  }
  return value;
}

/** Title/name for a TMDB id; null = doesn't exist; undefined = lookup failed. */
function tmdbName(kind, id) {
  return cached(`${kind}/${id}`, async () => {
    const apiKey = process.env.TMDB_API_KEY;
    if (!apiKey) return undefined;
    const res = await fetch(
      `https://api.themoviedb.org/3/${kind}/${id}?api_key=${apiKey}&language=en-US`,
      { signal: AbortSignal.timeout(3000) },
    );
    if (res.status === 404) return null;
    if (!res.ok) return undefined;
    const data = await res.json();
    return data.title || data.name || "";
  });
}

/** true/false = Archive video exists or not; undefined = lookup failed. */
function archiveVideoExists(identifier) {
  return cached(`free/${identifier}`, async () => {
    const res = await fetch(
      `https://archive.org/metadata/${encodeURIComponent(identifier)}/metadata`,
      { signal: AbortSignal.timeout(4000) },
    );
    if (!res.ok) return undefined;
    const data = await res.json();
    if (data.error || !data.result) return false;
    return [].concat(data.result.mediatype)[0] === "movies";
  });
}

// Rewriting to a route that doesn't exist renders app/not-found.js with a
// real 404 status, while the browser keeps the requested URL.
const notFound = (request) =>
  NextResponse.rewrite(new URL("/_not-found-page", request.url));

const settle = async (promise) => {
  try {
    return await promise;
  } catch {
    return undefined; // slow/unreachable upstream: serve the page normally
  }
};

/** Single-genre filter links -> the genre's landing page. */
function genreRedirect(request, kind) {
  const params = request.nextUrl.searchParams;
  const ids = (params.get("genre") || "").split(",").filter(Boolean);
  if (ids.length !== 1 || [...params.keys()].some((k) => k !== "genre"))
    return null;
  const genre = genreById(kind === "series" ? "tv" : "movie", ids[0]);
  if (!genre) return null;
  const url = request.nextUrl.clone();
  url.pathname = genrePath(kind === "series" ? "tv" : "movie", genre);
  url.search = "";
  return NextResponse.redirect(url, 301);
}

export async function proxy(request) {
  const [, kind, rawParam] = request.nextUrl.pathname.split("/");

  if (kind === "movies" || kind === "series") {
    return genreRedirect(request, kind) || NextResponse.next();
  }

  if (kind === "free") {
    let identifier = rawParam;
    try {
      identifier = decodeURIComponent(rawParam);
    } catch {
      return notFound(request);
    }
    if (!isArchiveId(identifier) || isTakenDown(identifier))
      return notFound(request);
    const exists = await settle(archiveVideoExists(identifier));
    return exists === false ? notFound(request) : NextResponse.next();
  }

  const id = parseIdParam(rawParam);
  if (!id) return notFound(request);

  const name = await settle(tmdbName(kind, id));
  if (name === null) return notFound(request);
  if (name === undefined) return NextResponse.next();

  const canonical = idSlug(id, name);
  if (rawParam === canonical) return NextResponse.next();

  const url = request.nextUrl.clone();
  url.pathname = `/${kind}/${canonical}`;
  return NextResponse.redirect(url, 301);
}

export const config = {
  matcher: [
    "/movie/:param",
    "/tv/:param",
    "/person/:param",
    "/free/:param",
    "/movies",
    "/series",
  ],
};
