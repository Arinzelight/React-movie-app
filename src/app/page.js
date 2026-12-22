import { tmdbSafe } from "@/lib/tmdb";
import { searchFreeFilms } from "@/services/archive";
import Trending from "@/views/Trending/Trending";

export const revalidate = 3600;

export default async function Page() {
  const [initialData, free] = await Promise.all([
    tmdbSafe("/trending/all/day", { page: 1 }, { revalidate: 3600 }),
    searchFreeFilms({ page: 1 }).catch(() => ({ items: [] })),
  ]);
  return (
    <Trending initialData={initialData} freeFilms={free.items.slice(0, 12)} />
  );
}
