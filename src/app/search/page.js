import { Suspense } from "react";
import LoadingGrid from "@/components/LoadingGrid/LoadingGrid";
import Search from "@/views/Search/Search";

export const metadata = {
  title: "Search Movies & TV Series",
  description: "Search thousands of movies and TV series by title.",
  alternates: { canonical: "/search" },
  // Internal search results shouldn't be indexed.
  robots: { index: false, follow: true },
};

export default function Page() {
  return (
    <Suspense fallback={<LoadingGrid count={8} />}>
      <Search />
    </Suspense>
  );
}
