import RelatedPosts from "@/components/RelatedPosts/RelatedPosts";
import Details from "@/views/Details/Details";
import { JsonLd } from "@/lib/seo";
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
      <Details key={content.id} mediaType="tv" content={content} />
      <RelatedPosts mediaType="tv" id={content.id} />
    </>
  );
}
