import Link from "next/link";
import DownloadIcon from "@mui/icons-material/Download";
import StarIcon from "@mui/icons-material/Star";
import AdSlot from "@/components/AdSlot/AdSlot";
import { img_92, unavailable } from "@/config/config";
import { formatPostDate, getAllPosts } from "@/lib/blog";
import { titlePath } from "@/lib/slug";
import { tmdbSafe } from "@/lib/tmdb";
import {
  archiveThumb,
  licenseLabel,
  searchFreeFilms,
} from "@/services/archive";
import "./Sidebar.css";

async function getFreeFilms() {
  try {
    return (await searchFreeFilms({ page: 1 })).items.slice(0, 5);
  } catch {
    return [];
  }
}

/** Right-hand column on desktop (stacks under the content on mobile). */
export default async function Sidebar() {
  const [trending, freeFilms, posts] = await Promise.all([
    tmdbSafe("/trending/all/week", {}, { revalidate: 3600 }, { results: [] }),
    getFreeFilms(),
    getAllPosts(),
  ]);
  const top = (trending.results || [])
    .filter((t) => t.media_type === "movie" || t.media_type === "tv")
    .slice(0, 10);

  return (
    <aside className="sidebar" aria-label="Sidebar">
      <AdSlot position="sidebar" />

      {top.length > 0 && (
        <section className="sideBox">
          <h2 className="sideBox__title">Trending This Week</h2>
          <ol className="sideList">
            {top.map((item, i) => {
              const name = item.title || item.name;
              const year = (
                item.release_date ||
                item.first_air_date ||
                ""
              ).slice(0, 4);
              return (
                <li key={`${item.media_type}-${item.id}`}>
                  <Link
                    href={titlePath(item.media_type, item.id, name)}
                    className="sideItem"
                  >
                    <span className="sideItem__rank">{i + 1}</span>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      className="sideItem__thumb"
                      src={
                        item.poster_path
                          ? `${img_92}${item.poster_path}`
                          : unavailable
                      }
                      alt=""
                      loading="lazy"
                    />
                    <span className="sideItem__text">
                      <span className="sideItem__name">{name}</span>
                      <span className="sideItem__meta">
                        {item.media_type === "tv" ? "TV Series" : "Movie"}
                        {year && ` · ${year}`}
                        {item.vote_average > 0 && (
                          <>
                            {" · "}
                            <StarIcon
                              sx={{
                                fontSize: 12,
                                color: "#fbbf24",
                                verticalAlign: "-1px",
                              }}
                            />{" "}
                            {item.vote_average.toFixed(1)}
                          </>
                        )}
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ol>
        </section>
      )}

      {freeFilms.length > 0 && (
        <section className="sideBox">
          <h2 className="sideBox__title">Free to Download</h2>
          <p className="sideBox__hint">
            Public-domain &amp; Creative Commons films
          </p>
          <ul className="sideList">
            {freeFilms.map((film) => (
              <li key={film.identifier}>
                <Link
                  href={`/free/${encodeURIComponent(film.identifier)}`}
                  className="sideItem"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    className="sideItem__thumb"
                    src={archiveThumb(film.identifier)}
                    alt=""
                    loading="lazy"
                  />
                  <span className="sideItem__text">
                    <span className="sideItem__name">{film.title}</span>
                    <span className="sideItem__meta sideItem__meta--free">
                      <DownloadIcon
                        sx={{ fontSize: 13, verticalAlign: "-2px" }}
                      />{" "}
                      {licenseLabel(film.licenseurl)}
                      {film.year && ` · ${film.year}`}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/free" className="sideBox__more">
            All free movies →
          </Link>
        </section>
      )}

      {posts.length > 0 && (
        <section className="sideBox">
          <h2 className="sideBox__title">Latest Articles</h2>
          <ul className="sideList">
            {posts.slice(0, 4).map((post) => (
              <li key={post.slug}>
                <Link
                  href={`/blog/${post.slug}`}
                  className="sideItem sideItem--post"
                >
                  <span className="sideItem__text">
                    <span className="sideItem__name">{post.title}</span>
                    <span className="sideItem__meta">
                      {formatPostDate(post.date)} · {post.readingMinutes} min
                      read
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/blog" className="sideBox__more">
            All articles →
          </Link>
        </section>
      )}

      <div className="sidebar__sticky">
        <AdSlot position="sidebarSticky" />
      </div>
    </aside>
  );
}
