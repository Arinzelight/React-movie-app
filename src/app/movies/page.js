import { DiscoverPage } from "@/lib/discoverPage";

export const metadata = {
  title: "Discover Movies – Browse by Genre, Rating & Year",
  description:
    "Browse popular and top-rated movies by genre, rating and release year, then see trailers, cast and where to watch them.",
  alternates: { canonical: "/movies" },
};

export default function Page({ searchParams }) {
  return <DiscoverPage type="movie" searchParams={searchParams} />;
}
