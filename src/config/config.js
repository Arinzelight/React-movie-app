//image sizes for tmdb
export const img_92 = "https://image.tmdb.org/t/p/w92";
export const img_300 = "https://image.tmdb.org/t/p/w300";
export const img_500 = "https://image.tmdb.org/t/p/w500";
export const img_780 = "https://image.tmdb.org/t/p/w780";
export const img_1280 = "https://image.tmdb.org/t/p/w1280";
export const img_342 = "https://image.tmdb.org/t/p/w342";
export const img_185 = "https://image.tmdb.org/t/p/w185";
export const img_original = "https://image.tmdb.org/t/p/original";

// contentModal and singleContent
export const unavailable =
  "https://www.movienewz.com/img/films/poster-holder.jpg";

// contentModal
export const unavailableLandscape =
  "https://user-images.githubusercontent.com/10515204/56117400-9a911800-5f85-11e9-878b-3f998609a6c8.jpg";

// For Carousel
export const noPicture =
  "https://upload.wikimedia.org/wikipedia/en/6/60/No_Picture.jpg";
// Site-wide settings used for SEO metadata, legal pages and the footer.
export const SITE = {
  name: "TV Show Room",
  description:
    "Discover trending movies and TV series, see where to stream them in your country, and watch free public-domain classics legally.",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(
    /\/$/,
    ""
  ),
  // TODO: replace with a real inbox before applying for AdSense.
  contactEmail: "contact@example.com",
  adsenseClient: process.env.NEXT_PUBLIC_ADSENSE_CLIENT || "",
};

// AdSense ad-unit ids ("data-ad-slot"). Create one display ad unit per
// position in AdSense → Ads → By ad unit, then paste its id here (or set the
// env var). A slot with no id renders nothing in production.
export const AD_SLOTS = {
  leaderboard: process.env.NEXT_PUBLIC_AD_SLOT_LEADERBOARD || "",
  inFeed: process.env.NEXT_PUBLIC_AD_SLOT_IN_FEED || "",
  inContent: process.env.NEXT_PUBLIC_AD_SLOT_IN_CONTENT || "",
  sidebar: process.env.NEXT_PUBLIC_AD_SLOT_SIDEBAR || "",
  sidebarSticky: process.env.NEXT_PUBLIC_AD_SLOT_SIDEBAR_STICKY || "",
};

// Show labelled grey boxes where ads will go (always on in `npm run dev`).
export const SHOW_AD_PLACEHOLDERS =
  process.env.NODE_ENV !== "production" ||
  process.env.NEXT_PUBLIC_SHOW_AD_PLACEHOLDERS === "true";
