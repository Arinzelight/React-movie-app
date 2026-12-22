import { tmdbSafe } from "@/lib/tmdb";
import Trending from "@/views/Trending/Trending";

export const revalidate = 3600;

export default async function Page() {
  const initialData = await tmdbSafe("/trending/all/day", { page: 1 }, { revalidate: 3600 });
  return <Trending initialData={initialData} />;
}
