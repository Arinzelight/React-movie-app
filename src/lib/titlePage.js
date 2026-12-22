import "server-only";
import { cache } from "react";
import { notFound } from "next/navigation";
import { img_500, img_780 } from "@/config/config";
import { NOINDEX, truncate } from "@/lib/seo";
import { parseIdParam, titlePath } from "@/lib/slug";
import { tmdb } from "@/lib/tmdb";

const APPEND = "videos,credits,recommendations,watch/providers,reviews";

/**
 * One TMDB call per title, shared by generateMetadata and the page.
 * `param` is the URL segment, e.g. "125988-silo"; only the id is used
 * (src/proxy.js has already redirected other spellings to the canonical one).
 */
export const getTitle = cache(async (mediaType, param) => {
  const id = parseIdParam(param);
  if (!id) return null;
  return tmdb(`/${mediaType}/${id}`, { append_to_response: APPEND });
});

export async function loadTitleOr404(mediaType, id) {
  const content = await getTitle(mediaType, id);
  if (!content) notFound();
  return content;
}

/**
 * No synopsis, no poster, or an obscure title nobody has rated with no cast
 * listed: not worth showing in search results until TMDB fills it in.
 */
export function isThinTitle(content) {
  const overview = (content.overview || "").trim();
  if (overview.length < 40 || !content.poster_path) return true;
  const cast = content.credits?.cast?.length || 0;
  return (content.vote_count || 0) < 5 && cast === 0;
}

export async function titleMetadata(mediaType, id) {
  const content = await getTitle(mediaType, id).catch(() => null);
  if (!content) return { title: "Not found" };

  const name = content.title || content.name;
  const year = (content.release_date || content.first_air_date || "").slice(
    0,
    4,
  );
  const fullTitle = year ? `${name} (${year})` : name;
  const kind = mediaType === "tv" ? "TV Series" : "Movie";
  const description = truncate(
    content.overview
      ? `${content.overview} Cast, trailer, ratings and where to watch.`
      : `${fullTitle} – ${kind}: cast, trailer, ratings and where to watch.`,
  );
  const image = content.backdrop_path
    ? `${img_780}${content.backdrop_path}`
    : content.poster_path
      ? `${img_500}${content.poster_path}`
      : undefined;
  const path = titlePath(mediaType, content.id, name);

  return {
    title: `${fullTitle} – ${kind}`,
    robots: isThinTitle(content) ? NOINDEX : undefined,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: mediaType === "tv" ? "video.tv_show" : "video.movie",
      title: fullTitle,
      description,
      url: path,
      images: image ? [{ url: image, alt: name }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: image ? [image] : undefined,
    },
  };
}

const isoDuration = (minutes) =>
  minutes > 0 ? `PT${Math.floor(minutes / 60)}H${minutes % 60}M` : undefined;

/** schema.org Movie / TVSeries data for rich results in Google Search. */
export function titleJsonLd(mediaType, content) {
  const isTv = mediaType === "tv";
  const cast = (content.credits?.cast || []).slice(0, 6).map((p) => ({
    "@type": "Person",
    name: p.name,
  }));
  const people = isTv
    ? (content.created_by || []).map((p) => ({
        "@type": "Person",
        name: p.name,
      }))
    : (content.credits?.crew || [])
        .filter((c) => c.job === "Director")
        .map((p) => ({ "@type": "Person", name: p.name }));

  return {
    "@context": "https://schema.org",
    "@type": isTv ? "TVSeries" : "Movie",
    name: content.title || content.name,
    description: content.overview || undefined,
    image: content.poster_path ? `${img_500}${content.poster_path}` : undefined,
    datePublished: content.release_date || content.first_air_date || undefined,
    genre: (content.genres || []).map((g) => g.name),
    actor: cast.length ? cast : undefined,
    ...(isTv
      ? {
          creator: people.length ? people : undefined,
          numberOfSeasons: content.number_of_seasons || undefined,
          numberOfEpisodes: content.number_of_episodes || undefined,
        }
      : {
          director: people.length ? people : undefined,
          duration: isoDuration(content.runtime),
        }),
    aggregateRating:
      content.vote_count > 0
        ? {
            "@type": "AggregateRating",
            ratingValue: Number(content.vote_average.toFixed(1)),
            ratingCount: content.vote_count,
            bestRating: 10,
            worstRating: 0,
          }
        : undefined,
  };
}
