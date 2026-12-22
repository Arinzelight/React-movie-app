"use client";

import {
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import ShuffleIcon from "@mui/icons-material/Shuffle";
import { Alert, Button } from "@mui/material";
import AdSlot from "../../components/AdSlot/AdSlot";
import FilterBar from "../../components/FilterBar/FilterBar";
import Genres from "../../components/Genres/Genres";
import LoadingGrid from "../../components/LoadingGrid/LoadingGrid";
import BasicPagination from "../../components/Pagination/BasicPagination";
import SingleContent from "../../components/SingleContent/SingleContent";
import useGenre from "../../hooks/useGenre";
import { tmdbGet } from "../../lib/tmdbClient";
import { titlePath } from "../../lib/slug";
import { discoverParams } from "./discoverParams";

const LABELS = {
  movie: { title: "Discover Movies", empty: "movies", error: "movies" },
  tv: { title: "Discover Series", empty: "TV series", error: "TV series" },
};

/**
 * Shared Movies / TV Series browser. The first page (and the genre list) is
 * rendered on the server; changing filters fetches through /api/tmdb.
 */
const Discover = ({
  type,
  allGenres,
  initialGenreIds = [],
  initialData,
  heading,
  intro,
}) => {
  const router = useRouter();
  const labels = LABELS[type];

  const [genres, setGenres] = useState(() =>
    allGenres.filter((g) => !initialGenreIds.includes(g.id)),
  );
  const [selectedGenres, setSelectedGenres] = useState(() =>
    allGenres.filter((g) => initialGenreIds.includes(g.id)),
  );
  const [page, setPage] = useState(1);
  const [content, setContent] = useState(initialData?.results || []);
  const [numOfPages, setNumOfPages] = useState(initialData?.total_pages || 0);
  const [minRating, setMinRating] = useState(0);
  const [sortBy, setSortBy] = useState("popularity.desc");
  const [year, setYear] = useState("");
  const [loading, setLoading] = useState(!initialData);
  const [error, setError] = useState(null);

  const genreforURL = useGenre(selectedGenres);
  const filters = useMemo(
    () => ({ genres: genreforURL, page, minRating, sortBy, year }),
    [genreforURL, page, minRating, sortBy, year],
  );
  const filtersKey = JSON.stringify(filters);
  // Skip the first fetch: the server already rendered these results.
  const lastKey = useRef(initialData ? filtersKey : null);

  const fetchContent = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await tmdbGet(
        `/discover/${type}`,
        discoverParams(type, filters),
      );
      setContent(data.results || []);
      setNumOfPages(data.total_pages || 0);
    } catch (err) {
      console.error(err);
      setError(`Failed to load ${labels.error}. Please try again.`);
    } finally {
      setLoading(false);
    }
  }, [type, filters, labels.error]);

  useEffect(() => {
    if (lastKey.current === filtersKey) return;
    lastKey.current = filtersKey;
    window.scrollTo(0, 0);
    fetchContent();
  }, [filtersKey, fetchContent]);

  const handleReset = () => {
    setMinRating(0);
    setSortBy("popularity.desc");
    setYear("");
    setPage(1);
  };

  const handleSurpriseMe = () => {
    if (!content.length) return;
    const pick = content[Math.floor(Math.random() * content.length)];
    router.push(titlePath(type, pick.id, pick.title || pick.name));
  };

  return (
    <div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 10,
        }}
      >
        <h1 className="pageTitle" style={{ margin: 0, fontWeight: "inherit" }}>
          {heading || labels.title}
        </h1>
        <Button
          size="small"
          variant="outlined"
          startIcon={<ShuffleIcon />}
          onClick={handleSurpriseMe}
          disabled={!content.length}
          sx={{ color: "#93c5fd", borderColor: "rgba(147,197,253,0.4)" }}
        >
          Surprise Me
        </Button>
      </div>

      {intro && <p className="discoverIntro">{intro}</p>}

      <Genres
        selectedGenres={selectedGenres}
        setSelectedGenres={setSelectedGenres}
        genres={genres}
        setGenres={setGenres}
        setPage={setPage}
      />
      <FilterBar
        type={type}
        minRating={minRating}
        setMinRating={setMinRating}
        sortBy={sortBy}
        setSortBy={setSortBy}
        year={year}
        setYear={setYear}
        setPage={setPage}
        onReset={handleReset}
      />

      {error && (
        <Alert
          severity="error"
          sx={{ mb: 2 }}
          action={
            <Button color="inherit" size="small" onClick={fetchContent}>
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
            <Fragment key={c.id}>
              {i === 12 && <AdSlot position="inFeed" />}
              <SingleContent
                id={c.id}
                poster={c.poster_path}
                title={c.title || c.name}
                date={c.first_air_date || c.release_date}
                media_type={type}
                vote_average={c.vote_average}
              />
            </Fragment>
          ))}
          {!error && content.length === 0 && (
            <p
              style={{
                color: "#94a3b8",
                padding: "32px 0",
                gridColumn: "1 / -1",
              }}
            >
              No {labels.empty} match the selected filters.
            </p>
          )}
        </div>
      )}

      {numOfPages > 1 && !loading && (
        <BasicPagination
          page={page}
          setPage={setPage}
          numOfPages={numOfPages}
        />
      )}
    </div>
  );
};

export default Discover;
