import { cache } from "react";
import Breadcrumbs from "@/components/Breadcrumbs/Breadcrumbs";
import { notFound } from "next/navigation";
import { isNumericId, JsonLd, truncate } from "@/lib/seo";
import { archiveThumb, getFreeFilm, isOpenLicense } from "@/services/archive";
import FreeMovieDetails from "@/views/FreeMovies/FreeMovieDetails";

export const revalidate = 86400;

const loadFilm = cache(async (identifier) => {
  try {
    return await getFreeFilm(decodeURIComponent(identifier));
  } catch (err) {
    console.error(err.message);
    return null;
  }
});

export async function generateMetadata({ params }) {
  const { identifier } = await params;
  const film = await loadFilm(identifier);
  if (!film) return { title: "Not found" };
  const name = film.year ? `${film.title} (${film.year})` : film.title;
  const description = truncate(
    film.description ||
      `Watch and download ${film.title} free and legally. Public domain / Creative Commons film.`
  );
  const path = `/free/${encodeURIComponent(film.identifier)}`;
  return {
    title: `${name} – Watch & Download Free`,
    description,
    alternates: { canonical: path },
    // Only index items with an open license on record.
    robots: isOpenLicense(film.licenseUrl || "") ? undefined : { index: false },
    openGraph: {
      type: "video.movie",
      title: name,
      description,
      url: path,
      images: [{ url: archiveThumb(film.identifier), alt: film.title }],
    },
  };
}

export default async function Page({ params }) {
  const { identifier } = await params;
  const film = await loadFilm(identifier);
  if (!film) notFound();

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Movie",
          name: film.title,
          description: film.description ? truncate(film.description, 300) : undefined,
          image: archiveThumb(film.identifier),
          dateCreated: film.year && isNumericId(film.year) ? String(film.year) : undefined,
          license: film.licenseUrl || undefined,
          isAccessibleForFree: true,
        }}
      />
      <Breadcrumbs
        items={[{ name: "Free Movies", href: "/free" }, { name: film.title }]}
      />
      <FreeMovieDetails key={film.identifier} film={film} />
    </>
  );
}
