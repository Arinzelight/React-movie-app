import Link from "next/link";
import { formatPostDate } from "@/lib/blog";
import "./PostCard.css";

/** Blog post teaser. `cover` is resolved by the caller (see blogCovers). */
export default function PostCard({ post, cover }) {
  return (
    <article className="postCard">
      <Link href={`/blog/${post.slug}`} className="postCard__link">
        <div className="postCard__cover">
          {cover ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={cover} alt="" loading="lazy" />
          ) : (
            <span className="postCard__coverFallback" aria-hidden="true">
              {post.title.slice(0, 1)}
            </span>
          )}
          {post.draft && <span className="postCard__draft">Draft</span>}
        </div>
        <div className="postCard__body">
          {post.tags.length > 0 && (
            <span className="postCard__tag">{post.tags[0]}</span>
          )}
          <h2 className="postCard__title">{post.title}</h2>
          <p className="postCard__excerpt">{post.description}</p>
          <span className="postCard__meta">
            <time dateTime={post.date}>{formatPostDate(post.date)}</time> ·{" "}
            {post.readingMinutes} min read
          </span>
        </div>
      </Link>
    </article>
  );
}
