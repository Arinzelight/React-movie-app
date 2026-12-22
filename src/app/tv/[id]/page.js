import Breadcrumbs from "@/components/Breadcrumbs/Breadcrumbs";
import RelatedPosts from "@/components/RelatedPosts/RelatedPosts";
import Details from "@/views/Details/Details";
import { JsonLd } from "@/lib/seo";
import { watchSummary } from "@/lib/watchProviders";
import { loadTitleOr404, titleJsonLd, titleMetadata } from "@/lib/titlePage";

export const revalidate = 3600;

export async function generateMetadata({ params }) {
  const { id } = await params;
  return titleMetadata("tv", id);
}

export default async function Page({ params }) {
  const { id } = await params;
  const content = await loadTitleOr404("tv", id);
  return (
    <>
      <JsonLd data={titleJsonLd("tv", content)} />
      <Breadcrumbs
        items={[
          { name: "TV Series", href: "/series" },
          { name: content.title || content.name },
        ]}
      />
      <Details
        key={content.id}
        mediaType="tv"
        content={content}
        watchText={watchSummary(
          content.title || content.name,
          content["watch/providers"]?.results,
        )}
      />
      <RelatedPosts mediaType="tv" id={content.id} />
    </>
  );
}
