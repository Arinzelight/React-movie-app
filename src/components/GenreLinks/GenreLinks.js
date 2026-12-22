import Link from "next/link";
import { GENRES, genrePath } from "@/lib/genres";
import "./GenreLinks.css";

/** Plain links to every genre page, so search engines can find them all. */
export default function GenreLinks({ type, current }) {
  const label = type === "tv" ? "TV Series" : "Movies";
  return (
    <nav className="genreLinks" aria-label={`${label} by genre`}>
      <h2 className="genreLinks__title">Browse {label} by Genre</h2>
      <ul>
        {GENRES[type].map((g) => (
          <li key={g.id}>
            <Link
              href={genrePath(type, g)}
              aria-current={g.id === current ? "page" : undefined}
            >
              {g.name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
