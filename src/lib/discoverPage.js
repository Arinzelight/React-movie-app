import "server-only";
import GenreLinks from "@/components/GenreLinks/GenreLinks";
import { genreChips } from "@/lib/genres";
import { tmdbSafe } from "@/lib/tmdb";
import Discover from "@/views/Discover/Discover";
import { discoverParams } from "@/views/Discover/discoverParams";

/** Server part of /movies and /series: first page of results + genre links. */
export async function DiscoverPage({ type, searchParams }) {
  const { genre } = await searchParams;
  const allGenres = genreChips(type);
  const requested = String(genre || "")
    .split(",")
    .map(Number);
  // Same order the client uses (allGenres order), so its first render matches.
  const initialGenreIds = allGenres
    .filter((g) => requested.includes(g.id))
    .map((g) => g.id);

  const initialData = await tmdbSafe(
    `/discover/${type}`,
    discoverParams(type, { genres: initialGenreIds.join(",") }),
    { revalidate: 3600 },
  );

  return (
    <>
      <Discover
        key={initialGenreIds.join(",")}
        type={type}
        allGenres={allGenres}
        initialGenreIds={initialGenreIds}
        initialData={initialData}
      />
      <GenreLinks type={type} />
    </>
  );
}
