import Breadcrumbs from "@/components/Breadcrumbs/Breadcrumbs";
import RelatedPosts from "@/components/RelatedPosts/RelatedPosts";
import Details from "@/views/Details/Details";
import { JsonLd } from "@/lib/seo";
import { watchSummary } from "@/lib/watchProviders";
import { loadTitleOr404, titleJsonLd, titleMetadata } from "@/lib/titlePage";
import { findFreeMatch } from "@/services/archive";

export const revalidate = 3600;

export async function generateMetadata({ params }) {
  const { id } = await params;
  return titleMetadata("movie", id);
}

export default async function Page({ params }) {
  const { id } = await params;
  const content = await loadTitleOr404("movie", id);
  // Legal free copy on the Internet Archive (public domain / CC), if any.
  const freeDownload = await findFreeMatch(
    content.title,
    (content.release_date || "").slice(0, 4),
  ).catch(() => null);
  return (
    <>
      <JsonLd data={titleJsonLd("movie", content)} />
      <Breadcrumbs
        items={[
          { name: "Movies", href: "/movies" },
          { name: content.title || content.name },
        ]}
      />
      <Details
        key={content.id}
        mediaType="movie"
        content={content}
        freeDownload={freeDownload}
        watchText={watchSummary(
          content.title,
          content["watch/providers"]?.results,
        )}
      />
      <RelatedPosts mediaType="movie" id={content.id} />
    </>
  );
}
