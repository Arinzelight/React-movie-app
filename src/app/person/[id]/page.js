import { cache } from "react";
import Breadcrumbs from "@/components/Breadcrumbs/Breadcrumbs";
import { notFound } from "next/navigation";
import { img_500 } from "@/config/config";
import { JsonLd, NOINDEX, truncate } from "@/lib/seo";
import { parseIdParam, personPath } from "@/lib/slug";
import { tmdb } from "@/lib/tmdb";
import Person from "@/views/Person/Person";

export const revalidate = 86400;

const getPerson = cache(async (param) => {
  const id = parseIdParam(param);
  if (!id) return null;
  return tmdb(`/person/${id}`, { append_to_response: "combined_credits" });
});

/** Unique movie/TV credits, most popular first. */
const knownFor = (person) => {
  const unique = new Map();
  (person.combined_credits?.cast || []).forEach((item) => {
    if (item.media_type !== "movie" && item.media_type !== "tv") return;
    const key = `${item.media_type}-${item.id}`;
    if (!unique.has(key)) unique.set(key, item);
  });
  return [...unique.values()]
    .sort((a, b) => (b.popularity || 0) - (a.popularity || 0))
    .slice(0, 24);
};

export async function generateMetadata({ params }) {
  const { id } = await params;
  const person = await getPerson(id).catch(() => null);
  if (!person) return { title: "Not found" };
  const titles = knownFor(person)
    .slice(0, 3)
    .map((c) => c.title || c.name);
  const description = truncate(
    person.biography ||
      `${person.name}${
        titles.length ? `, known for ${titles.join(", ")}` : ""
      }. Biography, filmography and photos.`,
  );
  const image = person.profile_path
    ? `${img_500}${person.profile_path}`
    : undefined;
  // No photo, no biography and barely any credits: keep out of the index.
  const thin =
    !person.profile_path &&
    (person.biography || "").trim().length < 40 &&
    knownFor(person).length < 3;
  return {
    title: `${person.name} – Movies & TV Shows`,
    robots: thin ? NOINDEX : undefined,
    description,
    alternates: { canonical: personPath(person.id, person.name) },
    openGraph: {
      type: "profile",
      title: person.name,
      description,
      url: personPath(person.id, person.name),
      images: image ? [{ url: image, alt: person.name }] : undefined,
    },
  };
}

export default async function Page({ params }) {
  const { id } = await params;
  const person = await getPerson(id);
  if (!person) notFound();
  const credits = knownFor(person);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Person",
          name: person.name,
          description: person.biography
            ? truncate(person.biography, 300)
            : undefined,
          image: person.profile_path
            ? `${img_500}${person.profile_path}`
            : undefined,
          birthDate: person.birthday || undefined,
          birthPlace: person.place_of_birth || undefined,
          jobTitle: person.known_for_department || undefined,
        }}
      />
      <Breadcrumbs items={[{ name: "People" }, { name: person.name }]} />
      <Person key={person.id} person={person} credits={credits} />
    </>
  );
}
