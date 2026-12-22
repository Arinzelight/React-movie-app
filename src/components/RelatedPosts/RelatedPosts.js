import PostCard from "@/components/PostCard/PostCard";
import { getPostsForTitle } from "@/lib/blog";
import { resolveCover } from "@/lib/blogTitles";
import "@/components/PostCard/PostCard.css";

/** "From the blog" section for a movie/TV page: posts that mention it. */
export default async function RelatedPosts({ mediaType, id }) {
  const posts = (await getPostsForTitle(mediaType, id)).slice(0, 3);
  if (!posts.length) return null;
  const covers = await Promise.all(posts.map(resolveCover));

  return (
    <section className="detailsSection" style={{ marginTop: 40 }}>
      <h2 className="detailsSection__title">From the blog</h2>
      <div className="postGrid">
        {posts.map((post, i) => (
          <PostCard key={post.slug} post={post} cover={covers[i]} />
        ))}
      </div>
    </section>
  );
}
