"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import BookmarkIcon from "@mui/icons-material/Bookmark";
import ClearIcon from "@mui/icons-material/Clear";
import LocalMoviesIcon from "@mui/icons-material/LocalMovies";
import SearchIcon from "@mui/icons-material/Search";
import { Badge } from "@mui/material";
import useWatchlist from "../../hooks/useWatchlist";
import "./Header.css";

const NAV_LINKS = [
  { label: "Trending", path: "/" },
  { label: "Movies", path: "/movies" },
  { label: "TV Series", path: "/series" },
  { label: "Free Movies", path: "/free" },
  { label: "Blog", path: "/blog" },
];

const Header = () => {
  const router = useRouter();
  const pathname = usePathname();
  const { watchlist } = useWatchlist();
  const [query, setQuery] = useState("");

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      router.push(`/search?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/search");
    }
  };

  return (
    <header className="header">
      <div className="header__inner">
        <Link href="/" className="header__brand" aria-label="Home">
          <span className="header__logoIcon">
            <LocalMoviesIcon sx={{ fontSize: 20 }} />
          </span>
          <span className="header__brandText">
            TV SHOW <span className="header__brandAccent">ROOM</span>
          </span>
        </Link>

        <nav className="header__nav" aria-label="Primary navigation">
          {NAV_LINKS.map((link) => {
            const active =
              link.path === "/"
                ? pathname === "/"
                : pathname.startsWith(link.path);
            return (
              <Link
                key={link.path}
                href={link.path}
                className={`header__navLink ${
                  active ? "header__navLink--active" : ""
                }`}
                aria-current={active ? "page" : undefined}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="header__actions">
          {pathname !== "/search" && (
            <form className="header__searchForm" onSubmit={handleSearchSubmit}>
              <SearchIcon
                sx={{
                  fontSize: 18,
                  color: "#60a5fa",
                  flexShrink: 0,
                }}
              />
              <input
                type="text"
                className="header__searchInput"
                placeholder="Search movies, series..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Search movies and TV series"
              />
              {query && (
                <button
                  type="button"
                  className="header__searchClear"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                >
                  <ClearIcon sx={{ fontSize: 15 }} />
                </button>
              )}
            </form>
          )}

          <Link
            href="/watchlist"
            className={`header__iconBtn ${
              pathname === "/watchlist" ? "header__iconBtn--active" : ""
            }`}
            aria-label="Open Watchlist"
            title="Watchlist"
          >
            <Badge badgeContent={watchlist.length} color="primary" max={99}>
              <BookmarkIcon sx={{ fontSize: 20 }} />
            </Badge>
          </Link>
        </div>
      </div>
    </header>
  );
};

export default Header;
