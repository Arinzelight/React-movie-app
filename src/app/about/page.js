import Link from "next/link";
import { SITE } from "@/config/config";

export const metadata = {
  title: "About",
  description: `What ${SITE.name} is, where our data comes from, and how we keep things legal.`,
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <article className="legalPage">
      <h1>About {SITE.name}</h1>
      <p>
        {SITE.name} helps you decide what to watch next. Browse what&apos;s
        trending, explore movies and TV series by genre, rating and year, read
        cast and episode details, watch trailers, and see exactly which
        streaming, rental or purchase services carry a title in your country.
      </p>

      <h2>Where to watch, legally</h2>
      <p>
        We never host, stream or link to pirated copies of films or shows.
        Our <strong>Where to Watch</strong> listings point you to licensed
        services such as Netflix, Prime Video, Apple TV and others. Many of them
        let you download titles for offline viewing inside their own apps.
      </p>

      <h2>Free &amp; legal movies</h2>
      <p>
        Our <Link href="/free">Free Movies</Link> section features films that
        are in the public domain or released under Creative Commons licenses,
        served directly by the non-profit{" "}
        <a href="https://archive.org" target="_blank" rel="noopener noreferrer">
          Internet Archive
        </a>
        . These are the only films you can stream or download from our pages.
      </p>

      <h2>Our data sources</h2>
      <ul>
        <li>
          Movie and TV information, images and ratings:{" "}
          <a href="https://www.themoviedb.org" target="_blank" rel="noopener noreferrer">
            The Movie Database (TMDB)
          </a>
          . This product uses the TMDB API but is not endorsed or certified by
          TMDB.
        </li>
        <li>
          Streaming availability:{" "}
          <a href="https://www.justwatch.com" target="_blank" rel="noopener noreferrer">
            JustWatch
          </a>
          , via TMDB.
        </li>
        <li>Trailers: YouTube embeds from official channels.</li>
        <li>Free films: the Internet Archive.</li>
      </ul>

      <h2>Get in touch</h2>
      <p>
        Questions, corrections or partnership ideas? Visit our{" "}
        <Link href="/contact">contact page</Link>.
      </p>
    </article>
  );
}
