import Link from "next/link";
import { notFound } from "next/navigation";
import AdSlot from "@/components/AdSlot/AdSlot";
import Breadcrumbs from "@/components/Breadcrumbs/Breadcrumbs";
import PostCard from "@/components/PostCard/PostCard";
import SingleContent from "@/components/SingleContent/SingleContent";
import { SITE } from "@/config/config";
import { formatPostDate, getAllPosts, getPost } from "@/lib/blog";
import { getTitleRef, resolveCover } from "@/lib/blogTitles";
import { JsonLd } from "@/lib/seo";
import "@/components/PostCard/PostCard.css";
import "./post.css";

export const revalidate = 3600;
export const dynamicParams = false;

/**
 * Splits article HTML after the paragraph closest to the middle, so an ad can
 * sit mid-article. Short posts (< 6 paragraphs) aren't split.
 */
function splitForAd(html) {
  const ends = [...html.matchAll(/<\/p>/g)].map((m) => m.index + 4);
  if (ends.length < 6) return [html, ""];
  // Only cut between top-level blocks (not inside a list, quote or table).
  const balanced = (prefix) =>
    ["blockquote", "ul", "ol", "table", "div"].every(
      (tag) =>
        (prefix.match(new RegExp(`<${tag}[\\s>]`, "g")) || []).length ===
        (prefix.match(new RegExp(`</${tag}>`, "g")) || []).length,
    );
  const middle = Math.floor(ends.length / 2) - 1;
  const order = ends
    .map((_, i) => i)
    .sort((a, b) => Math.abs(a - middle) - Math.abs(b - middle));
  const index = order.find(
    (i) => i > 0 && i < ends.length - 1 && balanced(html.slice(0, ends[i])),
  );
  if (index === undefined) return [html, ""];
  return [html.slice(0, ends[index]), html.slice(ends[index])];
}

export async function generateStaticParams() {
  return (await getAllPosts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return { title: "Not found" };
  const cover = await resolveCover(post);
  const url = `/blog/${post.slug}`;
  return {
    title: post.title,
    description: post.description,
    alternates: { canonical: url },
    robots: post.draft ? { index: false } : undefined,
    authors: post.author ? [{ name: post.author }] : undefined,
    openGraph: {
      type: "article",
      title: post.title,
      description: post.description,
      url,
      publishedTime: post.date,
      modifiedTime: post.updated || post.date,
      authors: post.author ? [post.author] : undefined,
      tags: post.tags,
      images: cover ? [{ url: cover, alt: post.coverAlt }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      images: cover ? [cover] : undefined,
    },
  };
}

export default async function PostPage({ params }) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();

  const [cover, mentioned, allPosts] = await Promise.all([
    resolveCover(post),
    Promise.all(post.titles.map(getTitleRef)),
    getAllPosts(),
  ]);
  const titles = mentioned.filter(Boolean);
  const related = allPosts
    .filter((p) => p.slug !== post.slug)
    .map((p) => ({
      post: p,
      score:
        p.tags.filter((t) => post.tags.includes(t)).length * 2 +
        p.titles.filter((t) => post.titles.includes(t)).length * 3,
    }))
    .sort((a, b) => b.score - a.score || b.post.date.localeCompare(a.post.date))
    .slice(0, 3)
    .map((r) => r.post);
  const relatedCovers = await Promise.all(related.map(resolveCover));

  return (
    <article className="post">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: post.title,
          description: post.description,
          datePublished: post.date,
          dateModified: post.updated || post.date,
          image: cover || undefined,
          author: post.author
            ? { "@type": "Person", name: post.author }
            : { "@type": "Organization", name: SITE.name },
          publisher: { "@type": "Organization", name: SITE.name },
          mainEntityOfPage: `${SITE.url}/blog/${post.slug}`,
          keywords: post.tags.join(", ") || undefined,
        }}
      />
      <Breadcrumbs
        items={[{ name: "Blog", href: "/blog" }, { name: post.title }]}
      />

      <header className="post__header">
        {post.draft && (
          <p className="post__draft">Draft: only visible in development</p>
        )}
        {post.tags.length > 0 && (
          <p className="post__tags">{post.tags.join(" · ")}</p>
        )}
        <h1 className="post__title">{post.title}</h1>
        <p className="post__meta">
          {post.author && <>By {post.author} · </>}
          <time dateTime={post.date}>{formatPostDate(post.date)}</time>
          {post.updated && post.updated !== post.date && (
            <>
              {" "}
              · Updated{" "}
              <time dateTime={post.updated}>
                {formatPostDate(post.updated)}
              </time>
            </>
          )}
          {" · "}
          {post.readingMinutes} min read
        </p>
      </header>

      {cover && (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="post__cover" src={cover} alt={post.coverAlt} />
      )}

      {(() => {
        const [first, second] = splitForAd(post.html);
        return (
          <>
            <div
              className="prose"
              dangerouslySetInnerHTML={{ __html: first }}
            />
            {second && (
              <>
                <AdSlot position="inContent" />
                <div
                  className="prose"
                  dangerouslySetInnerHTML={{ __html: second }}
                />
              </>
            )}
          </>
        );
      })()}

      {titles.length > 0 && (
        <section className="post__section">
          <h2>In this article</h2>
          <p className="post__sectionHint">
            Cast, trailers and where to watch in your country.
          </p>
          <div className="trending">
            {titles.map((t) => (
              <SingleContent
                key={`${t.media_type}-${t.id}`}
                id={t.id}
                poster={t.poster_path}
                title={t.title || t.name}
                date={t.release_date || t.first_air_date}
                media_type={t.media_type}
                vote_average={t.vote_average}
              />
            ))}
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section className="post__section">
          <h2>More from the blog</h2>
          <div className="postGrid">
            {related.map((p, i) => (
              <PostCard key={p.slug} post={p} cover={relatedCovers[i]} />
            ))}
          </div>
        </section>
      )}

      <p className="post__footer">
        <Link href="/blog">← All articles</Link>
      </p>
    </article>
  );
}
