import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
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
];

const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { watchlist } = useWatchlist();
  const [query, setQuery] = useState("");

  const handleLogoClick = () => {
    navigate("/");
    window.scrollTo(0, 0);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      navigate(`/search?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate("/search");
    }
  };

  return (
    <header className="header">
      <div className="header__inner">
        <button
          type="button"
          className="header__brand"
          onClick={handleLogoClick}
        >
          <span className="header__logoIcon">
            <LocalMoviesIcon sx={{ fontSize: 20 }} />
          </span>
          <span className="header__brandText">
            TV SHOW <span className="header__brandAccent">ROOM</span>
          </span>
        </button>

        <nav className="header__nav" aria-label="Primary navigation">
          {NAV_LINKS.map((link) => {
            const active =
              link.path === "/"
                ? location.pathname === "/"
                : location.pathname.startsWith(link.path);
            return (
              <button
                key={link.path}
                type="button"
                className={`header__navLink ${
                  active ? "header__navLink--active" : ""
                }`}
                onClick={() => navigate(link.path)}
              >
                {link.label}
              </button>
            );
          })}
        </nav>

        <div className="header__actions">
          {location.pathname !== "/search" && (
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

          <button
            type="button"
            className={`header__iconBtn ${
              location.pathname === "/watchlist"
                ? "header__iconBtn--active"
                : ""
            }`}
            onClick={() => navigate("/watchlist")}
            aria-label="Open Watchlist"
            title="Watchlist"
          >
            <Badge badgeContent={watchlist.length} color="primary" max={99}>
              <BookmarkIcon sx={{ fontSize: 20 }} />
            </Badge>
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
