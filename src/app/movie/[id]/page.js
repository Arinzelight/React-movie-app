import RelatedPosts from "@/components/RelatedPosts/RelatedPosts";
import Details from "@/views/Details/Details";
import { JsonLd } from "@/lib/seo";
import { loadTitleOr404, titleJsonLd, titleMetadata } from "@/lib/titlePage";

export const revalidate = 3600;

export async function generateMetadata({ params }) {
  const { id } = await params;
  return titleMetadata("movie", id);
}

export default async function Page({ params }) {
  const { id } = await params;
  const content = await loadTitleOr404("movie", id);
  return (
    <>
      <JsonLd data={titleJsonLd("movie", content)} />
      <Details key={content.id} mediaType="movie" content={content} />
      <RelatedPosts mediaType="movie" id={content.id} />
    </>
  );
}
