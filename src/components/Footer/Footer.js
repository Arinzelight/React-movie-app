import Link from "next/link";
import { SITE } from "@/config/config";

const LINKS = [
  { href: "/blog", label: "Blog" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/privacy-policy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms of Use" },
  { href: "/dmca", label: "DMCA / Copyright" },
];

export default function Footer() {
  return (
    <footer className="siteFooter">
      <nav className="siteFooter__links" aria-label="Site information">
        {LINKS.map((link) => (
          <Link key={link.href} href={link.href}>
            {link.label}
          </Link>
        ))}
      </nav>
      <p className="siteFooter__tmdb">
        <a
          href="https://www.themoviedb.org"
          target="_blank"
          rel="noopener noreferrer"
          className="siteFooter__tmdbBadge"
        >
          TMDB
        </a>
        <span>
          This product uses the TMDB API but is not endorsed or certified by
          TMDB. Streaming availability by JustWatch.
        </span>
      </p>
      <p style={{ margin: 0 }}>
        © {new Date().getFullYear()} {SITE.name}. We don&apos;t host or link to
        pirated content.
      </p>
    </footer>
  );
}
