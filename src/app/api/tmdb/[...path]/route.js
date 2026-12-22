import { tmdb, TmdbError } from "@/lib/tmdb";

// Only the TMDB endpoints the app actually uses can be reached through here.
const ALLOWED_ROOTS = new Set([
  "trending",
  "discover",
  "search",
  "genre",
  "movie",
  "tv",
  "person",
]);
const SEGMENT = /^[A-Za-z0-9_-]+$/;
const MAX_PARAMS = 20;

export async function GET(request, { params }) {
  const { path = [] } = await params;
  if (
    path.length === 0 ||
    path.length > 6 ||
    !ALLOWED_ROOTS.has(path[0]) ||
    !path.every((segment) => SEGMENT.test(segment))
  ) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }

  const query = {};
  let count = 0;
  for (const [key, value] of request.nextUrl.searchParams) {
    if (key === "api_key" || ++count > MAX_PARAMS) continue;
    query[key] = value.slice(0, 200);
  }

  try {
    const data = await tmdb(`/${path.join("/")}`, query, { revalidate: 600 });
    if (!data) return Response.json({ error: "Not found" }, { status: 404 });
    return Response.json(data, {
      headers: {
        "Cache-Control": "public, s-maxage=600, stale-while-revalidate=3600",
      },
    });
  } catch (err) {
    const status = err instanceof TmdbError && err.status < 500 ? err.status : 502;
    return Response.json({ error: "Upstream error" }, { status });
  }
}
