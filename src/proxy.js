import { NextResponse } from "next/server";
import { idSlug, parseIdParam } from "@/lib/slug";

/**
 * Canonical URLs for titles and people. Runs before the page renders, so
 * search engines get a real 301 (a redirect from inside a streamed page would
 * only be a client-side redirect).
 *
 *   /tv/125988            -> 301 /tv/125988-silo
 *   /tv/125988-old-name   -> 301 /tv/125988-silo
 *   /tv/125988-silo       -> served as is
 */

const TTL_MS = 24 * 60 * 60 * 1000;
const MAX_ENTRIES = 5000;
// id -> { name, expires }. Per server instance; the TMDB lookup only happens
// on a cache miss.
const names = new Map();

async function lookupName(kind, id) {
  const key = `${kind}/${id}`;
  const hit = names.get(key);
  if (hit && hit.expires > Date.now()) return hit.name;

  const apiKey = process.env.TMDB_API_KEY;
  if (!apiKey) return undefined;
  const url = `https://api.themoviedb.org/3/${kind}/${id}?api_key=${apiKey}&language=en-US`;
  const res = await fetch(url, { signal: AbortSignal.timeout(3000) });
  if (res.status === 404) return null;
  if (!res.ok) return undefined;
  const data = await res.json();
  const name = data.title || data.name || "";

  if (names.size >= MAX_ENTRIES) names.delete(names.keys().next().value);
  names.set(key, { name, expires: Date.now() + TTL_MS });
  return name;
}

export async function proxy(request) {
  const [, kind, param] = request.nextUrl.pathname.split("/");
  const id = parseIdParam(param);
  if (!id) return NextResponse.next(); // the page renders its 404

  let name;
  try {
    name = await lookupName(kind, id);
  } catch {
    name = undefined; // TMDB slow/unreachable: serve the page, don't block it
  }
  // null = unknown id (page 404s); undefined = lookup failed.
  if (name === null || name === undefined) return NextResponse.next();

  const canonical = idSlug(id, name);
  if (param === canonical) return NextResponse.next();

  const url = request.nextUrl.clone();
  url.pathname = `/${kind}/${canonical}`;
  return NextResponse.redirect(url, 301);
}

export const config = {
  matcher: ["/movie/:param", "/tv/:param", "/person/:param"],
};
