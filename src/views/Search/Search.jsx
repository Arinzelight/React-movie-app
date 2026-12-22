"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import ClearIcon from "@mui/icons-material/Clear";
import HistoryIcon from "@mui/icons-material/History";
import SearchIcon from "@mui/icons-material/Search";
import {
  Alert,
  Button,
  Chip,
  createTheme,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  ThemeProvider,
} from "@mui/material";
import LoadingGrid from "../../components/LoadingGrid/LoadingGrid";
import BasicPagination from "../../components/Pagination/BasicPagination";
import SingleContent from "../../components/SingleContent/SingleContent";
import { tmdbGet } from "../../lib/tmdbClient";
import "./Search.css";

const RECENT_KEY = "movie_app_recent_searches";
const TYPE_LIST = ["multi", "movie", "tv"];
const RATING_OPTIONS = [
  { label: "Any Rating", value: 0 },
  { label: "6+ ★", value: 6 },
  { label: "7+ ★", value: 7 },
  { label: "8+ ★", value: 8 },
];

const darkTheme = createTheme({
  palette: {
    mode: "dark",
    primary: { main: "#60a5fa" },
  },
});

const readRecent = () => {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

const Search = () => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const initialQuery = searchParams.get("q") || "";
  const initialType = TYPE_LIST.includes(searchParams.get("type"))
    ? TYPE_LIST.indexOf(searchParams.get("type"))
    : 0;
  const initialPage = Number(searchParams.get("page")) || 1;

  const [inputText, setInputText] = useState(initialQuery);
  const [debouncedQuery, setDebouncedQuery] = useState(initialQuery);
  const [type, setType] = useState(initialType);
  const [page, setPage] = useState(initialPage);
  const [content, setContent] = useState([]);
  const [numOfPages, setNumOfPages] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [minRating, setMinRating] = useState(0);
  const [sortBy, setSortBy] = useState("relevance");
  const [recentSearches, setRecentSearches] = useState([]);

  // localStorage is only available after hydration.
  useEffect(() => setRecentSearches(readRecent()), []);

  const saveRecentSearch = useCallback((term) => {
    const trimmed = term.trim();
    if (!trimmed) return;
    setRecentSearches((prev) => {
      const next = [
        trimmed,
        ...prev.filter((item) => item.toLowerCase() !== trimmed.toLowerCase()),
      ].slice(0, 6);
      localStorage.setItem(RECENT_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  useEffect(() => {
    if (initialQuery && initialQuery !== debouncedQuery) {
      setInputText(initialQuery);
      setDebouncedQuery(initialQuery);
      setPage(1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialQuery]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(inputText.trim());
    }, 400);
    return () => clearTimeout(timer);
  }, [inputText]);

  useEffect(() => {
    const params = new URLSearchParams();
    if (debouncedQuery) params.set("q", debouncedQuery);
    if (type !== 0) params.set("type", TYPE_LIST[type]);
    if (page > 1) params.set("page", String(page));
    const next = params.toString();
    if (next === window.location.search.replace(/^\?/, "")) return;
    router.replace(next ? `${pathname}?${next}` : pathname, { scroll: false });
  }, [debouncedQuery, type, page, router, pathname]);

  const fetchSearch = useCallback(async () => {
    if (!debouncedQuery) {
      setContent([]);
      setNumOfPages(0);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);
    const endpoint = TYPE_LIST[type];

    try {
      const data = await tmdbGet(`/search/${endpoint}`, {
        query: debouncedQuery,
        page,
        include_adult: "false",
      });
      const rawResults = data.results || [];
      const filtered =
        endpoint === "multi"
          ? rawResults.filter(
              (item) => item.media_type === "movie" || item.media_type === "tv",
            )
          : rawResults;

      setContent(filtered);
      setNumOfPages(data.total_pages || 0);
      saveRecentSearch(debouncedQuery);
    } catch (err) {
      console.error(err);
      setError("Failed to fetch search results. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [debouncedQuery, type, page, saveRecentSearch]);

  useEffect(() => {
    window.scrollTo(0, 0);
    fetchSearch();
  }, [fetchSearch]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    setDebouncedQuery(inputText.trim());
  };

  const handleClear = () => {
    setInputText("");
    setDebouncedQuery("");
    setPage(1);
  };

  const displayedContent = useMemo(() => {
    let list = [...content];
    if (minRating > 0) {
      list = list.filter((item) => (item.vote_average || 0) >= minRating);
    }
    if (sortBy === "rating") {
      list.sort((a, b) => (b.vote_average || 0) - (a.vote_average || 0));
    } else if (sortBy === "newest") {
      list.sort((a, b) => {
        const dateA = new Date(
          a.release_date || a.first_air_date || 0,
        ).getTime();
        const dateB = new Date(
          b.release_date || b.first_air_date || 0,
        ).getTime();
        return dateB - dateA;
      });
    }
    return list;
  }, [content, minRating, sortBy]);

  return (
    <div className="searchPage">
      <ThemeProvider theme={darkTheme}>
        <form className="searchBarForm" onSubmit={handleSubmit}>
          <div className="searchBarInputWrap">
            <SearchIcon
              sx={{ fontSize: 22, color: "#60a5fa", flexShrink: 0 }}
            />
            <input
              type="text"
              className="searchBarInput"
              placeholder="Search movies, TV series..."
              value={inputText}
              onChange={(e) => {
                setInputText(e.target.value);
                setPage(1);
              }}
              aria-label="Search movies or TV series"
              autoFocus
            />
            {inputText && (
              <button
                type="button"
                className="searchBarClear"
                onClick={handleClear}
                aria-label="Clear search"
              >
                <ClearIcon sx={{ fontSize: 18 }} />
              </button>
            )}
            <button type="submit" className="searchSubmitBtn">
              Search
            </button>
          </div>
        </form>

        <div className="searchTabsRow">
          <div
            className="searchSegmented"
            role="tablist"
            aria-label="Search type"
          >
            {[
              { label: "All", value: 0 },
              { label: "Movies", value: 1 },
              { label: "TV Series", value: 2 },
            ].map((tab) => (
              <button
                key={tab.value}
                type="button"
                role="tab"
                aria-selected={type === tab.value}
                className={`searchSegmented__btn ${
                  type === tab.value ? "searchSegmented__btn--active" : ""
                }`}
                onClick={() => {
                  setType(tab.value);
                  setPage(1);
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {debouncedQuery && (
          <div className="searchFilters">
            <div className="searchFilters__ratings">
              {RATING_OPTIONS.map((opt) => (
                <Chip
                  key={opt.value}
                  label={opt.label}
                  clickable
                  size="small"
                  color={minRating === opt.value ? "primary" : "default"}
                  variant={minRating === opt.value ? "filled" : "outlined"}
                  onClick={() => setMinRating(opt.value)}
                />
              ))}
            </div>

            <FormControl size="small" sx={{ minWidth: 160 }}>
              <InputLabel id="search-sort-label">Sort Results</InputLabel>
              <Select
                labelId="search-sort-label"
                value={sortBy}
                label="Sort Results"
                onChange={(e) => setSortBy(e.target.value)}
              >
                <MenuItem value="relevance">Relevance</MenuItem>
                <MenuItem value="rating">Highest Rated</MenuItem>
                <MenuItem value="newest">Newest First</MenuItem>
              </Select>
            </FormControl>
          </div>
        )}
      </ThemeProvider>

      {!debouncedQuery && recentSearches.length > 0 && (
        <div className="recentSearches">
          <div className="recentSearches__header">
            <span>
              <HistoryIcon
                sx={{ fontSize: 16, verticalAlign: "middle", mr: 0.5 }}
              />
              Recent Searches
            </span>
            <Button
              size="small"
              onClick={() => {
                localStorage.removeItem(RECENT_KEY);
                setRecentSearches([]);
              }}
              sx={{ color: "#94a3b8" }}
            >
              Clear
            </Button>
          </div>
          <div className="recentSearches__chips">
            {recentSearches.map((term) => (
              <Chip
                key={term}
                label={term}
                clickable
                onClick={() => {
                  setInputText(term);
                  setDebouncedQuery(term);
                  setPage(1);
                }}
                sx={{ bgcolor: "rgba(255,255,255,0.08)", color: "#e2e8f0" }}
              />
            ))}
          </div>
        </div>
      )}

      {!debouncedQuery && (
        <div className="searchEmptyPrompt">
          Start typing to search across movies and TV series.
        </div>
      )}

      {error && (
        <Alert
          severity="error"
          sx={{ mb: 2 }}
          action={
            <Button color="inherit" size="small" onClick={fetchSearch}>
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      )}

      {loading ? (
        <LoadingGrid count={8} />
      ) : (
        <div className="trending">
          {displayedContent.map((c) => (
            <SingleContent
              key={`${c.media_type || TYPE_LIST[type]}-${c.id}`}
              id={c.id}
              poster={c.poster_path}
              title={c.title || c.name}
              date={c.first_air_date || c.release_date}
              media_type={c.media_type || (type === 2 ? "tv" : "movie")}
              vote_average={c.vote_average}
            />
          ))}
          {debouncedQuery && !error && displayedContent.length === 0 && (
            <div className="searchEmptyPrompt">
              No results matched “{debouncedQuery}”
              {minRating > 0 ? ` with rating ${minRating}+` : ""}.
            </div>
          )}
        </div>
      )}

      {numOfPages > 1 && debouncedQuery && !loading && (
        <BasicPagination
          page={page}
          setPage={setPage}
          numOfPages={numOfPages}
        />
      )}
    </div>
  );
};

export default Search;
