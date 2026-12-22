// Internet Archive (archive.org) public APIs. Used from server components
// (cached by Next.js) and from the browser (both endpoints allow CORS).
const SEARCH_URL = "https://archive.org/advancedsearch.php";
const METADATA_URL = "https://archive.org/metadata";

export const archiveThumb = (identifier) =>
  `https://archive.org/services/img/${identifier}`;
export const archiveEmbed = (identifier) =>
  `https://archive.org/embed/${identifier}`;
export const archivePage = (identifier) =>
  `https://archive.org/details/${identifier}`;
export const archiveDownload = (identifier, fileName) =>
  `https://archive.org/download/${identifier}/${fileName
    .split("/")
    .map(encodeURIComponent)
    .join("/")}`;

export const FREE_CATEGORIES = [
  { key: "all", label: "All" },
  { key: "feature_films", label: "Feature Films" },
  { key: "animationandcartoons", label: "Animation" },
  { key: "scifi_horror", label: "Sci-Fi & Horror" },
  { key: "film_noir", label: "Film Noir" },
  { key: "silent_films", label: "Silent Films" },
];

export const FREE_SORTS = [
  { key: "downloads desc", label: "Most Popular" },
  { key: "year desc", label: "Newest" },
  { key: "year asc", label: "Oldest" },
  { key: "titleSorter asc", label: "Title A–Z" },
];

const CATEGORY_KEYS = FREE_CATEGORIES.filter((c) => c.key !== "all").map(
  (c) => c.key,
);

// Only items whose uploader marked them public domain or Creative Commons.
// That excludes most rips of copyrighted films, which have no license.
const LICENSE_FILTER = "licenseurl:(*publicdomain* OR *creativecommons*)";

// Keeps adult/exploitation titles out of listings so pages stay within
// Google AdSense content policies. Archive metadata is user-supplied, so this
// is a best-effort filter: extend the lists if something slips through.
const BLOCKED_TITLE_WORDS = [
  "nudist",
  "nudism",
  "nude",
  "naked",
  "sex",
  "sexy",
  "erotic",
  "burlesque",
  "stripper",
  "striptease",
  "reefer",
  "marijuana",
  "cocaine",
];
const BLOCKED_SUBJECTS = [
  "nudity",
  "nudist",
  "nudism",
  "sexploitation",
  "erotica",
  "erotic",
  "adult",
  "burlesque",
  '"exploitation film"',
  "stag",
];
const CONTENT_FILTER = [
  `NOT title:(${BLOCKED_TITLE_WORDS.join(" OR ")})`,
  `NOT subject:(${BLOCKED_SUBJECTS.join(" OR ")})`,
].join(" AND ");

// Archive identifiers removed after a copyright / DMCA report. Add the id
// (the part after /free/ in the URL) and redeploy.
const TAKEDOWN_IDS = new Set([]);
export const isTakenDown = (identifier) => TAKEDOWN_IDS.has(identifier);

export const isOpenLicense = (url = "") =>
  /creativecommons\.org|publicdomain/i.test(url);

const escapeQuery = (text) =>
  text.replace(/([+\-!(){}[\]^"~*?:\\/]|&&|\|\|)/g, "\\$1");

export const PAGE_SIZE = 24;

async function getJson(url, { signal, revalidate = 3600 } = {}) {
  // Never let a slow Archive response hold up a page render.
  const timeout = AbortSignal.timeout(5000);
  const res = await fetch(url, {
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    next: { revalidate },
  });
  if (!res.ok) throw new Error(`Internet Archive ${res.status}`);
  return res.json();
}

export async function searchFreeFilms({
  query = "",
  category = "all",
  sort = "downloads desc",
  page = 1,
  signal,
}) {
  const collections =
    category === "all" ? CATEGORY_KEYS : [category].filter(Boolean);
  const parts = [
    `collection:(${collections.join(" OR ")})`,
    "mediatype:movies",
    LICENSE_FILTER,
    CONTENT_FILTER,
  ];
  const trimmed = query.trim();
  if (trimmed) parts.push(`title:(${escapeQuery(trimmed)})`);

  const params = new URLSearchParams({
    q: parts.join(" AND "),
    rows: String(PAGE_SIZE),
    page: String(page),
    output: "json",
  });
  ["identifier", "title", "year", "downloads", "licenseurl"].forEach((f) =>
    params.append("fl[]", f),
  );
  params.append("sort[]", sort);

  const data = await getJson(`${SEARCH_URL}?${params}`, { signal });
  if (data?.error) throw new Error(data.error);
  const total = data?.response?.numFound || 0;
  return {
    items: (data?.response?.docs || []).filter(
      (doc) => !TAKEDOWN_IDS.has(doc.identifier),
    ),
    total,
    totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
  };
}

const normalizeTitle = (text = "") =>
  String(text)
    .toLowerCase()
    .replace(/\(\s*\d{4}\s*\)/g, "")
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/^(the|a|an) /, "")
    .trim();

/**
 * Finds a free (public-domain / Creative Commons) copy of a movie on the
 * Internet Archive by exact title and release year (±1). Returns the most
 * downloaded match, or null. Used to show a legal "Free Download" button on
 * movie pages.
 */
export async function findFreeMatch(title, year) {
  const wanted = normalizeTitle(title);
  const y = Number(year);
  if (!wanted || !Number.isInteger(y) || y < 1880) return null;

  const params = new URLSearchParams({
    q: [
      `collection:(${CATEGORY_KEYS.join(" OR ")})`,
      "mediatype:movies",
      LICENSE_FILTER,
      CONTENT_FILTER,
      `title:("${String(title).replace(/["\\]/g, " ")}")`,
      `year:[${y - 1} TO ${y + 1}]`,
    ].join(" AND "),
    rows: "10",
    output: "json",
  });
  ["identifier", "title", "year", "licenseurl"].forEach((f) =>
    params.append("fl[]", f),
  );
  params.append("sort[]", "downloads desc");

  const data = await getJson(`${SEARCH_URL}?${params}`, { revalidate: 86400 });
  const match = (data?.response?.docs || []).find(
    (doc) =>
      normalizeTitle(doc.title) === wanted && !TAKEDOWN_IDS.has(doc.identifier),
  );
  return match
    ? { identifier: match.identifier, license: licenseLabel(match.licenseurl) }
    : null;
}

// Video formats worth offering, best first.
const VIDEO_FORMATS = [
  "h.264 HD",
  "h.264",
  "MPEG4",
  "512Kb MPEG4",
  "h.264 IA",
  "Matroska",
  "WebM",
  "Ogg Video",
  "MPEG2",
];

const formatRank = (format) => {
  const idx = VIDEO_FORMATS.indexOf(format);
  return idx === -1 ? VIDEO_FORMATS.length : idx;
};

export const formatBytes = (bytes) => {
  const n = Number(bytes);
  if (!n) return null;
  const units = ["B", "KB", "MB", "GB"];
  const i = Math.min(
    Math.floor(Math.log(n) / Math.log(1024)),
    units.length - 1,
  );
  return `${(n / 1024 ** i).toFixed(i >= 2 ? 1 : 0)} ${units[i]}`;
};

const first = (value) => (Array.isArray(value) ? value[0] : value);

const ENTITIES = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
};

// Plain-text version of the uploader's HTML description. Works on the server
// (no DOM); the result is rendered as text, so React escapes it.
const stripHtml = (html = "") =>
  String(html)
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|li|h\d)>/gi, "\n\n")
    .replace(/<[^>]*>/g, "")
    .replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (match, code) => {
      if (code[0] === "#") {
        const n =
          code[1].toLowerCase() === "x"
            ? parseInt(code.slice(2), 16)
            : parseInt(code.slice(1), 10);
        return Number.isFinite(n) && n > 0 && n < 0x110000
          ? String.fromCodePoint(n)
          : "";
      }
      return ENTITIES[code.toLowerCase()] ?? match;
    })
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

/** Archive identifiers: letters, digits, dot, dash, underscore. */
export const isArchiveId = (id) => /^[A-Za-z0-9._-]{1,100}$/.test(String(id));

/** Returns null when the item doesn't exist or isn't a video. */
export async function getFreeFilm(identifier, { signal } = {}) {
  if (!isArchiveId(identifier) || TAKEDOWN_IDS.has(identifier)) return null;
  const data = await getJson(
    `${METADATA_URL}/${encodeURIComponent(identifier)}`,
    {
      signal,
      revalidate: 86400,
    },
  );
  if (!data?.metadata || first(data.metadata.mediatype) !== "movies")
    return null;

  const meta = data.metadata;
  const downloads = (data.files || [])
    .filter((f) => VIDEO_FORMATS.includes(f.format))
    .map((f) => ({
      name: f.name,
      format: f.format,
      size: formatBytes(f.size),
      height: Number(f.height) || null,
      url: archiveDownload(identifier, f.name),
    }))
    .sort((a, b) => formatRank(a.format) - formatRank(b.format));

  return {
    identifier,
    title: first(meta.title) || identifier,
    year: first(meta.year) || first(meta.date)?.slice(0, 4) || null,
    runtime: first(meta.runtime) || null,
    creator: first(meta.creator) || null,
    description: stripHtml(first(meta.description) || ""),
    licenseUrl: first(meta.licenseurl) || null,
    subjects: [
      ...new Set(
        []
          .concat(meta.subject || [])
          .flatMap((sub) => String(sub).split(/[;,]/))
          .map((sub) => sub.trim())
          .filter(Boolean),
      ),
    ].slice(0, 8),
    downloads,
  };
}

export const licenseLabel = (url = "") => {
  if (!url) return "Unknown license";
  if (url.includes("publicdomain")) return "Public Domain";
  const m = /licenses\/([a-z-]+)\/?([\d.]+)?/i.exec(url);
  return m
    ? `CC ${m[1].toUpperCase()}${m[2] ? ` ${m[2]}` : ""}`
    : "Creative Commons";
};
