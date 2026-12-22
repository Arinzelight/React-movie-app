import "server-only";
import { img_780 } from "@/config/config";
import { tmdbSafe } from "@/lib/tmdb";

/** Basic TMDB details for a "movie/123" reference (cached a day). */
export function getTitleRef(ref) {
  const [mediaType, id] = ref.split("/");
  return tmdbSafe(`/${mediaType}/${id}`, {}, { revalidate: 86400 }).then((data) =>
    data ? { ...data, media_type: mediaType } : null
  );
}

/** Cover image: the post's own, else the first mentioned title's backdrop. */
export async function resolveCover(post) {
  if (post.cover) return post.cover;
  if (!post.titles.length) return null;
  const title = await getTitleRef(post.titles[0]);
  const path = title?.backdrop_path || title?.poster_path;
  return path ? `${img_780}${path}` : null;
}
