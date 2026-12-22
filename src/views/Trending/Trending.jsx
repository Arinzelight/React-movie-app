"use client";

import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Alert,
  Button,
  createTheme,
  ThemeProvider,
  ToggleButton,
  ToggleButtonGroup,
} from "@mui/material";
import AdSlot from "../../components/AdSlot/AdSlot";
import FreeCard from "../../components/FreeCard/FreeCard";
import HeroSpotlight from "../../components/HeroSpotlight/HeroSpotlight";
import LoadingGrid from "../../components/LoadingGrid/LoadingGrid";
import BasicPagination from "../../components/Pagination/BasicPagination";
import SingleContent from "../../components/SingleContent/SingleContent";
import useRecentlyViewed from "../../hooks/useRecentlyViewed";
import { tmdbGet } from "../../lib/tmdbClient";

const darkTheme = createTheme({
  palette: {
    mode: "dark",
    primary: { main: "#60a5fa" },
  },
});

/** Home page. `initialData` is today's trending page 1, rendered on the server. */
const Trending = ({ initialData, freeFilms = [] }) => {
  const [page, setPage] = useState(1);
  const [timeWindow, setTimeWindow] = useState("day");
  const [mediaFilter, setMediaFilter] = useState("all");
  const [content, setContent] = useState(initialData?.results || []);
  const [numOfPages, setNumOfPages] = useState(initialData?.total_pages || 10);
  const [loading, setLoading] = useState(!initialData);
  const [error, setError] = useState(null);
  const { history, clearRecentlyViewed } = useRecentlyViewed();

  const fetchTrending = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await tmdbGet(`/trending/${mediaFilter}/${timeWindow}`, {
        page,
      });
      setContent(data.results || []);
      setNumOfPages(data.total_pages || 10);
    } catch (err) {
      console.error(err);
      setError("Failed to load trending titles. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [mediaFilter, timeWindow, page]);

  const queryKey = `${mediaFilter}|${timeWindow}|${page}`;
  // The server already rendered the default view, so skip fetching it again.
  const lastKey = useRef(initialData ? "all|day|1" : null);

  useEffect(() => {
    if (lastKey.current === queryKey) return;
    lastKey.current = queryKey;
    window.scrollTo(0, 0);
    fetchTrending();
  }, [queryKey, fetchTrending]);

  return (
    <div>
      <h1 className="visuallyHidden">Trending movies and TV series</h1>
      {!loading && page === 1 && content.length > 0 && (
        <HeroSpotlight items={content} />
      )}

      <ThemeProvider theme={darkTheme}>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 12,
            margin: "12px 0 18px",
          }}
        >
          <ToggleButtonGroup
            size="small"
            value={mediaFilter}
            exclusive
            onChange={(_e, val) => {
              if (val) {
                setMediaFilter(val);
                setPage(1);
              }
            }}
          >
            <ToggleButton value="all">All</ToggleButton>
            <ToggleButton value="movie">Movies</ToggleButton>
            <ToggleButton value="tv">TV Series</ToggleButton>
          </ToggleButtonGroup>

          <ToggleButtonGroup
            size="small"
            value={timeWindow}
            exclusive
            onChange={(_e, val) => {
              if (val) {
                setTimeWindow(val);
                setPage(1);
              }
            }}
          >
            <ToggleButton value="day">Today</ToggleButton>
            <ToggleButton value="week">This Week</ToggleButton>
          </ToggleButtonGroup>
        </div>
      </ThemeProvider>

      {error && (
        <Alert
          severity="error"
          sx={{ mb: 2 }}
          action={
            <Button color="inherit" size="small" onClick={fetchTrending}>
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      )}

      {loading ? (
        <LoadingGrid />
      ) : (
        <div className="trending">
          {content.map((c, i) => (
            <Fragment key={`${c.media_type || mediaFilter}-${c.id}`}>
              {i === 12 && <AdSlot position="inFeed" />}
              <SingleContent
                id={c.id}
                poster={c.poster_path}
                title={c.title || c.name}
                date={c.first_air_date || c.release_date}
                media_type={
                  c.media_type ||
                  (mediaFilter === "all" ? "movie" : mediaFilter)
                }
                vote_average={c.vote_average}
              />
            </Fragment>
          ))}
        </div>
      )}

      {numOfPages > 1 && !loading && (
        <BasicPagination
          page={page}
          setPage={setPage}
          numOfPages={numOfPages}
        />
      )}

      {freeFilms.length > 0 && (
        <section style={{ marginTop: 32 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "baseline",
              gap: 12,
              marginBottom: 12,
            }}
          >
            <h2 style={{ margin: 0, fontSize: "1.2rem", color: "#f1f5f9" }}>
              Free to Download{" "}
              <span style={{ fontSize: 13, fontWeight: 400, color: "#94a3b8" }}>
                Public domain &amp; Creative Commons
              </span>
            </h2>
            <Link
              href="/free"
              style={{ color: "#93c5fd", fontSize: 14, whiteSpace: "nowrap" }}
            >
              See all →
            </Link>
          </div>
          <div className="freeRow">
            {freeFilms.map((item) => (
              <FreeCard key={item.identifier} item={item} />
            ))}
          </div>
        </section>
      )}

      {history.length > 0 && (
        <section style={{ marginTop: 32 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 12,
            }}
          >
            <h2 style={{ margin: 0, fontSize: "1.2rem", color: "#f1f5f9" }}>
              Recently Viewed
            </h2>
            <Button
              size="small"
              onClick={clearRecentlyViewed}
              sx={{ color: "#94a3b8" }}
            >
              Clear
            </Button>
          </div>
          <div className="trending">
            {history.slice(0, 6).map((item) => (
              <SingleContent
                key={`recent-${item.media_type}-${item.id}`}
                id={item.id}
                poster={item.poster}
                title={item.title}
                date={item.date}
                media_type={item.media_type}
                vote_average={item.vote_average}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default Trending;
