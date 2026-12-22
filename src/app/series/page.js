import { DiscoverPage } from "@/lib/discoverPage";

export const metadata = {
  title: "Discover TV Series – Browse by Genre, Rating & Year",
  description:
    "Browse popular and top-rated TV series by genre, rating and first-air year, with episode guides, cast and where to stream them.",
  alternates: { canonical: "/series" },
};

export default function Page({ searchParams }) {
  return <DiscoverPage type="tv" searchParams={searchParams} />;
}
