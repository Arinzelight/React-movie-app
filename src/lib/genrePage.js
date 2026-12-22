import "server-only";
import { notFound } from "next/navigation";
import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs/Breadcrumbs";
import GenreLinks from "@/components/GenreLinks/GenreLinks";
import { SITE } from "@/config/config";
import { GENRES, genreBySlug, genreChips, genrePath } from "@/lib/genres";
import { JsonLd, truncate } from "@/lib/seo";
import { titlePath } from "@/lib/slug";
import { tmdbSafe } from "@/lib/tmdb";
import Discover from "@/views/Discover/Discover";
import { discoverParams } from "@/views/Discover/discoverParams";

const SECTION = {
  movie: { name: "Movies", href: "/movies" },
  tv: { name: "TV Series", href: "/series" },
};

export const genreStaticParams = (type) =>
  GENRES[type].map((g) => ({ genre: g.slug }));

export async function genreMetadata(type, slug) {
  const genre = genreBySlug(type, slug);
  if (!genre) return { title: "Not found" };
  const year = new Date().getFullYear();
  const path = genrePath(type, genre);
  const title = `Best ${genre.plural} (${year}): Popular & Top Rated`;
  const description = truncate(
    `${genre.intro} Browse by rating and year, with trailers, cast and where to watch.`,
  );
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path },
  };
}

const yearOf = (t) => (t.release_date || t.first_air_date || "").slice(0, 4);

export async function GenrePage({ type, slug }) {
  const genre = genreBySlug(type, slug);
  if (!genre) notFound();

  const [popular, topRated] = await Promise.all([
    tmdbSafe(
      `/discover/${type}`,
      discoverParams(type, { genres: String(genre.id) }),
      { revalidate: 3600 },
    ),
    tmdbSafe(
      `/discover/${type}`,
      {
        ...discoverParams(type, {
          genres: String(genre.id),
          sortBy: "vote_average.desc",
        }),
        "vote_count.gte": type === "tv" ? "200" : "1000",
      },
      { revalidate: 86400 },
    ),
  ]);
  const best = (topRated?.results || []).slice(0, 10);
  const path = genrePath(type, genre);

  return (
    <>
      <Breadcrumbs items={[SECTION[type], { name: genre.name }]} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: `Best ${genre.plural}`,
          description: genre.intro,
          url: `${SITE.url}${path}`,
          mainEntity: {
            "@type": "ItemList",
            itemListElement: (popular?.results || [])
              .slice(0, 20)
              .map((t, i) => ({
                "@type": "ListItem",
                position: i + 1,
                url: `${SITE.url}${titlePath(type, t.id, t.title || t.name)}`,
                name: t.title || t.name,
              })),
          },
        }}
      />
      <Discover
        key={genre.id}
        type={type}
        allGenres={genreChips(type)}
        initialGenreIds={[genre.id]}
        initialData={popular}
        heading={`Best ${genre.plural}`}
        intro={genre.intro}
      />
      {best.length > 0 && (
        <section className="topRated">
          <h2 className="topRated__title">
            Highest-Rated {genre.plural} of All Time
          </h2>
          <ol>
            {best.map((t) => (
              <li key={t.id}>
                <Link href={titlePath(type, t.id, t.title || t.name)}>
                  {t.title || t.name}
                </Link>
                <span className="topRated__meta">
                  {yearOf(t) && `${yearOf(t)} · `}★ {t.vote_average.toFixed(1)}
                </span>
              </li>
            ))}
          </ol>
        </section>
      )}
      <GenreLinks type={type} current={genre.id} />
    </>
  );
}
