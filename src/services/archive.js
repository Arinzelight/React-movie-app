import axios from "axios";

// Internet Archive (archive.org) public APIs. Both send
// Access-Control-Allow-Origin: *, so they can be called from the browser.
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
  (c) => c.key
);

// Only items whose uploader marked them public domain or Creative Commons.
// That excludes most rips of copyrighted films, which have no license.
const LICENSE_FILTER = "licenseurl:(*publicdomain* OR *creativecommons*)";

// Keeps adult/exploitation titles out of listings so pages stay within
// Google AdSense content policies. Archive metadata is user-supplied, so this
// is a best-effort filter: extend the lists if something slips through.
const BLOCKED_TITLE_WORDS = [
  "nudist", "nudism", "nude", "naked", "sex", "sexy", "erotic",
  "burlesque", "stripper", "striptease", "reefer", "marijuana", "cocaine",
];
const BLOCKED_SUBJECTS = [
  "nudity", "nudist", "nudism", "sexploitation", "erotica", "erotic",
  "adult", "burlesque", '"exploitation film"', "stag",
];
const CONTENT_FILTER = [
  `NOT title:(${BLOCKED_TITLE_WORDS.join(" OR ")})`,
  `NOT subject:(${BLOCKED_SUBJECTS.join(" OR ")})`,
].join(" AND ");

export const isOpenLicense = (url = "") =>
  /creativecommons\.org|publicdomain/i.test(url);

const escapeQuery = (text) => text.replace(/([+\-!(){}[\]^"~*?:\\/]|&&|\|\|)/g, "\\$1");

export const PAGE_SIZE = 24;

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
    params.append("fl[]", f)
  );
  params.append("sort[]", sort);

  const { data } = await axios.get(`${SEARCH_URL}?${params}`, { signal });
  const total = data?.response?.numFound || 0;
  return {
    items: data?.response?.docs || [],
    total,
    totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
  };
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
  const i = Math.min(Math.floor(Math.log(n) / Math.log(1024)), units.length - 1);
  return `${(n / 1024 ** i).toFixed(i >= 2 ? 1 : 0)} ${units[i]}`;
};

const first = (value) => (Array.isArray(value) ? value[0] : value);

const stripHtml = (html = "") => {
  const doc = new DOMParser().parseFromString(html, "text/html");
  return (doc.body.textContent || "").replace(/\n{3,}/g, "\n\n").trim();
};

export async function getFreeFilm(identifier, { signal } = {}) {
  const { data } = await axios.get(
    `${METADATA_URL}/${encodeURIComponent(identifier)}`,
    { signal }
  );
  if (!data?.metadata) throw new Error("Not found");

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
          .filter(Boolean)
      ),
    ].slice(0, 8),
    downloads,
  };
}

export const licenseLabel = (url = "") => {
  if (!url) return "Unknown license";
  if (url.includes("publicdomain")) return "Public Domain";
  const m = /licenses\/([a-z-]+)\/?([\d.]+)?/i.exec(url);
  return m ? `CC ${m[1].toUpperCase()}${m[2] ? ` ${m[2]}` : ""}` : "Creative Commons";
};
