/**
 * Shared Where to Watch helpers (server and client). TMDB's watch/providers
 * data comes from JustWatch: { [region]: { link, flatrate, free, ads, rent, buy } }.
 */

// Subscription services whose apps support offline downloads (on most plans).
// Rentals and purchases from the big stores are downloadable too.
const OFFLINE_SUBSCRIPTIONS =
  /netflix|prime video|disney|apple tv\+|^max$|hbo max|paramount|showmax|hulu|peacock|youtube premium|crunchyroll|starz|mubi|britbox|bet\+|curiosity/i;
const OFFLINE_STORES =
  /apple tv|amazon video|google play|youtube|microsoft|vudu|fandango/i;

export const supportsDownload = (groupKey, providerName) =>
  groupKey === "flatrate"
    ? OFFLINE_SUBSCRIPTIONS.test(providerName)
    : (groupKey === "rent" || groupKey === "buy") &&
      OFFLINE_STORES.test(providerName);

const regionNames =
  typeof Intl !== "undefined" && Intl.DisplayNames
    ? new Intl.DisplayNames(["en"], { type: "region" })
    : null;

export const regionLabel = (code) => {
  try {
    return regionNames?.of(code) || code;
  } catch {
    return code;
  }
};

// Regions described in the page text, in order. NG first: the site's audience.
export const SUMMARY_REGIONS = ["NG", "US", "GB"];

const THE = new Set(["US", "GB", "AE", "NL", "PH"]);
const inRegion = (code) =>
  `in ${THE.has(code) ? "the " : ""}${regionLabel(code)}`;

// Reseller "channels" and ad tiers duplicate the main service in prose.
const VARIANT =
  /\s+(amazon channel|roku premium channel|apple tv channel)$|\s+(standard )?with ads$|\s+basic$/i;

const names = (list = []) => {
  const all = [...new Set(list.map((p) => p.provider_name))];
  const base = all.filter((n) => !VARIANT.test(n));
  return base.length ? base : all;
};

/** "A", "A and B", "A, B and C" (at most 3 names, then "and N more"). */
function joinNames(list, max = 3) {
  const shown = list.slice(0, max);
  const rest = list.length - shown.length;
  if (rest > 0) return `${shown.join(", ")} and ${rest} more`;
  if (shown.length <= 1) return shown.join("");
  return `${shown.slice(0, -1).join(", ")} and ${shown.at(-1)}`;
}

function regionSentence(title, code, offers) {
  const stream = names(offers.flatrate);
  const free = names([...(offers.free || []), ...(offers.ads || [])]);
  const rent = names(offers.rent);
  const buy = names(offers.buy);

  const parts = [];
  if (stream.length) parts.push(`streaming on ${joinNames(stream)}`);
  if (free.length) parts.push(`free to watch on ${joinNames(free)}`);
  const sameStores = rent.length && rent.join() === buy.join();
  if (sameStores) parts.push(`available to rent or buy on ${joinNames(rent)}`);
  else {
    if (rent.length) parts.push(`available to rent on ${joinNames(rent)}`);
    if (buy.length) parts.push(`available to buy on ${joinNames(buy)}`);
  }
  if (!parts.length) return null;

  const list =
    parts.length === 1
      ? parts[0]
      : `${parts.slice(0, -1).join(", ")} and ${parts.at(-1)}`;
  // Name subscription apps first (no extra cost), else the stores.
  const offlineStream = stream.filter((n) => supportsDownload("flatrate", n));
  const offlineStores = [...new Set([...rent, ...buy])].filter((n) =>
    supportsDownload("buy", n),
  );
  const apps = (offlineStream.length ? offlineStream : offlineStores).slice(
    0,
    2,
  );
  const offline = apps.length
    ? ` ${offlineStream.length ? "Subscribers can" : "After renting or buying, you can"} download it for offline viewing in the ${apps.join(" or ")} app.`
    : "";
  const place = inRegion(code);
  return `${place[0].toUpperCase()}${place.slice(1)}, ${title} is ${list}.${offline}`;
}

/**
 * Plain-language summary of where a title can be watched legally, written
 * from the provider data, e.g. "In Nigeria, Silo is streaming on Apple TV+."
 * Gives every title page unique text matching "where to watch X" searches.
 */
export function watchSummary(title, results = {}) {
  const regions = Object.keys(results || {});
  const sentences = SUMMARY_REGIONS.filter((c) => results?.[c])
    .map((c) => regionSentence(title, c, results[c]))
    .filter(Boolean);

  if (!regions.length) {
    return [
      `${title} isn't currently available to stream, rent or buy on any service we track. Add it to your watchlist and check back: streaming rights change often.`,
    ];
  }
  if (!sentences.length) {
    sentences.push(
      `${title} isn't available on the major services in Nigeria, the United States or the United Kingdom right now.`,
    );
  }
  if (regions.length > 1) {
    sentences.push(
      `It's offered in ${regions.length} countries in total; pick yours above to see local options.`,
    );
  }
  return sentences;
}
