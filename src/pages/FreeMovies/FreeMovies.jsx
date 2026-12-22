import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import ClearIcon from "@mui/icons-material/Clear";
import DownloadIcon from "@mui/icons-material/Download";
import SearchIcon from "@mui/icons-material/Search";
import {
  Alert,
  Button,
  Chip,
  createTheme,
  FormControl,
  MenuItem,
  Select,
  Skeleton,
  ThemeProvider,
} from "@mui/material";
import BasicPagination from "../../components/Pagination/BasicPagination";
import {
  archiveThumb,
  FREE_CATEGORIES,
  FREE_SORTS,
  licenseLabel,
  PAGE_SIZE,
  searchFreeFilms,
} from "../../services/archive";
import "./FreeMovies.css";

const darkTheme = createTheme({
  palette: { mode: "dark", primary: { main: "#60a5fa" } },
});

const FreeMovies = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get("q") || "";
  const category = searchParams.get("cat") || "all";
  const sort = searchParams.get("sort") || FREE_SORTS[0].key;
  const page = Number(searchParams.get("page")) || 1;

  const [input, setInput] = useState(query);
  const [result, setResult] = useState({ items: [], total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => setInput(query), [query]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    searchFreeFilms({ query, category, sort, page, signal: controller.signal })
      .then((res) => {
        setResult(res);
        setLoading(false);
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        setError(
          err?.message === "Network Error"
            ? "Couldn't reach the Internet Archive. Check your connection."
            : "The Internet Archive search is unavailable right now."
        );
        setLoading(false);
      });
    return () => controller.abort();
  }, [query, category, sort, page, reloadKey]);

  const updateParams = (changes) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(changes).forEach(([key, value]) => {
      if (value === "" || value == null) next.delete(key);
      else next.set(key, String(value));
    });
    if (!("page" in changes)) next.delete("page");
    setSearchParams(next);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    updateParams({ q: input.trim() });
  };

  // The Archive only pages through the first 10,000 results.
  const maxPages = Math.min(result.totalPages, Math.floor(10000 / PAGE_SIZE));

  return (
    <div className="freeMovies">
      <span className="pageTitle">Free &amp; Legal Movies</span>

      <p className="freeMovies__intro">
        Classic films, cartoons and open movies that are in the{" "}
        <strong>public domain</strong> or released under{" "}
        <strong>Creative Commons</strong> licenses, so you can stream and download
        them free and legally. Hosted by the{" "}
        <a href="https://archive.org" target="_blank" rel="noopener noreferrer">
          Internet Archive
        </a>
        .
      </p>

      <ThemeProvider theme={darkTheme}>
        <div className="freeMovies__controls">
          <form className="freeMovies__search" onSubmit={handleSubmit}>
            <SearchIcon sx={{ fontSize: 18, color: "#60a5fa" }} />
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Search classic films..."
              aria-label="Search free movies"
            />
            {input && (
              <button
                type="button"
                onClick={() => {
                  setInput("");
                  updateParams({ q: "" });
                }}
                aria-label="Clear search"
              >
                <ClearIcon sx={{ fontSize: 15 }} />
              </button>
            )}
          </form>

          <FormControl size="small" sx={{ minWidth: 170 }}>
            <Select
              value={sort}
              onChange={(e) => updateParams({ sort: e.target.value })}
              aria-label="Sort by"
            >
              {FREE_SORTS.map((s) => (
                <MenuItem key={s.key} value={s.key}>
                  {s.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </div>

        <div className="freeMovies__categories">
          {FREE_CATEGORIES.map((c) => (
            <Chip
              key={c.key}
              label={c.label}
              clickable
              color={category === c.key ? "primary" : "default"}
              variant={category === c.key ? "filled" : "outlined"}
              onClick={() => updateParams({ cat: c.key === "all" ? "" : c.key })}
            />
          ))}
        </div>
      </ThemeProvider>

      {error ? (
        <Alert
          severity="error"
          action={
            <Button
              color="inherit"
              size="small"
              onClick={() => setReloadKey((k) => k + 1)}
            >
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      ) : loading ? (
        <div className="trending">
          {Array.from({ length: 12 }).map((_, i) => (
            <Skeleton
              key={i}
              variant="rectangular"
              sx={{
                bgcolor: "rgba(255,255,255,0.08)",
                borderRadius: "12px",
                aspectRatio: "2 / 3",
                height: "auto",
              }}
            />
          ))}
        </div>
      ) : result.items.length === 0 ? (
        <p className="freeMovies__empty">
          {query
            ? `No free films match "${query}". Try a different title or category.`
            : "No films in this category right now."}
        </p>
      ) : (
        <>
          <p className="freeMovies__count">
            {result.total.toLocaleString()} free titles
          </p>
          <div className="trending">
            {result.items.map((item) => (
              <Link
                key={item.identifier}
                to={`/free/${encodeURIComponent(item.identifier)}`}
                className="freeCard"
              >
                <div className="freeCard__thumb">
                  <img
                    src={archiveThumb(item.identifier)}
                    alt=""
                    loading="lazy"
                  />
                  <span className="freeCard__license">
                    {licenseLabel(item.licenseurl)}
                  </span>
                </div>
                <div className="freeCard__body">
                  <span className="freeCard__title">{item.title}</span>
                  <span className="freeCard__meta">
                    {item.year || "—"}
                    {item.downloads > 0 && (
                      <>
                        {" "}
                        · <DownloadIcon sx={{ fontSize: 13 }} />{" "}
                        {Number(item.downloads).toLocaleString()}
                      </>
                    )}
                  </span>
                </div>
              </Link>
            ))}
          </div>
          {maxPages > 1 && (
            <BasicPagination
              page={page}
              numOfPages={maxPages}
              setPage={(p) => updateParams({ page: p })}
            />
          )}
        </>
      )}
    </div>
  );
};

export default FreeMovies;
