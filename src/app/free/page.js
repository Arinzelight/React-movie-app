import { Suspense } from "react";
import LoadingGrid from "@/components/LoadingGrid/LoadingGrid";
import {
  FREE_CATEGORIES,
  FREE_SORTS,
  searchFreeFilms,
} from "@/services/archive";
import FreeMovies from "@/views/FreeMovies/FreeMovies";

export const metadata = {
  title: "Free & Legal Movies – Public Domain Films to Stream and Download",
  description:
    "Watch and download thousands of public-domain and Creative Commons films free and legally: classic comedies, cartoons, film noir, silent films and open movies.",
  alternates: { canonical: "/free" },
};

const pick = (value, allowed, fallback) =>
  allowed.includes(value) ? value : fallback;

export default async function Page({ searchParams }) {
  const sp = await searchParams;
  const params = {
    query: String(sp.q || "").slice(0, 100),
    category: pick(sp.cat, FREE_CATEGORIES.map((c) => c.key), "all"),
    sort: pick(sp.sort, FREE_SORTS.map((s) => s.key), FREE_SORTS[0].key),
    page: Math.min(Math.max(Number(sp.page) || 1, 1), 416),
  };

  let result = { items: [], total: 0, totalPages: 1 };
  let error = null;
  try {
    result = await searchFreeFilms(params);
  } catch (err) {
    console.error(err.message);
    error = "The Internet Archive search is unavailable right now.";
  }

  return (
    <Suspense fallback={<LoadingGrid />}>
      <FreeMovies result={result} error={error} />
    </Suspense>
  );
}
