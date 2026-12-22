import { GenrePage, genreMetadata, genreStaticParams } from "@/lib/genrePage";

export const revalidate = 3600;
// Only the known genres exist; anything else is a real 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return genreStaticParams("tv");
}

export async function generateMetadata({ params }) {
  const { genre } = await params;
  return genreMetadata("tv", genre);
}

export default async function Page({ params }) {
  const { genre } = await params;
  return <GenrePage type="tv" slug={genre} />;
}
