/**
 * Readable URLs: /movie/550-fight-club, /tv/125988-silo, /person/287-brad-pitt.
 * The numeric TMDB id keeps each URL unique; the words are for people and
 * search engines. Pages only read the id, and src/proxy.js 301/308-redirects
 * any other spelling (bare id, old title, typo) to the canonical URL.
 */

/** "Spider-Man: Across the Spider-Verse" -> "spider-man-across-the-spider-verse" */
export function slugify(text = "") {
  return String(text)
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "") // strip accents: "Amélie" -> "amelie"
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/['’]/g, "") // "Schindler's" -> "schindlers"
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/, "");
}

/** "125988" or "125988-silo" -> "125988-silo" (title without Latin letters: just the id). */
export function idSlug(id, name) {
  const slug = slugify(name);
  return slug ? `${id}-${slug}` : String(id);
}

/** Canonical path for a movie or TV title. */
export const titlePath = (mediaType, id, name) =>
  `/${mediaType}/${idSlug(id, name)}`;

/** Canonical path for a person. */
export const personPath = (id, name) => `/person/${idSlug(id, name)}`;

/**
 * Reads the TMDB id from a route param like "125988-silo" (any suffix, so
 * misspelled or outdated slugs still resolve and get redirected); null if the
 * param doesn't start with a number.
 */
export function parseIdParam(param) {
  let text = String(param || "");
  try {
    text = decodeURIComponent(text);
  } catch {
    // Malformed escape (e.g. "%E5%"): the id prefix is still readable.
  }
  const match = /^(\d{1,10})(?:-.*)?$/s.exec(text);
  if (!match) return null;
  const id = Number(match[1]);
  return id > 0 ? String(id) : null;
}
