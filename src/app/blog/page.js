import PostCard from "@/components/PostCard/PostCard";
import { SITE } from "@/config/config";
import { getAllPosts } from "@/lib/blog";
import { resolveCover } from "@/lib/blogTitles";
import "@/components/PostCard/PostCard.css";

export const revalidate = 3600;

export const metadata = {
  title: "Blog – Reviews, Lists & Streaming Guides",
  description: `Reviews, watch lists and streaming guides from the ${SITE.name} team.`,
  alternates: { canonical: "/blog" },
};

export default async function BlogIndex() {
  const posts = await getAllPosts();
  const covers = await Promise.all(posts.map(resolveCover));

  return (
    <div style={{ paddingBottom: 24 }}>
      <h1 className="pageTitle" style={{ margin: "0 0 6px", fontWeight: "inherit" }}>
        Blog
      </h1>
      <p
        style={{
          textAlign: "center",
          color: "#94a3b8",
          margin: "0 auto 24px",
          maxWidth: 640,
        }}
      >
        Reviews, watch lists and guides to what&apos;s worth your time, and
        where to stream it.
      </p>

      {posts.length === 0 ? (
        <p style={{ textAlign: "center", color: "#94a3b8", padding: "48px 0" }}>
          No articles yet. Check back soon.
        </p>
      ) : (
        <div className="postGrid">
          {posts.map((post, i) => (
            <PostCard key={post.slug} post={post} cover={covers[i]} />
          ))}
        </div>
      )}
    </div>
  );
}
