import axios from "axios";
import { useCallback, useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import ShuffleIcon from "@mui/icons-material/Shuffle";
import { Alert, Button } from "@mui/material";
import FilterBar from "../../components/FilterBar/FilterBar";
import Genres from "../../components/Genres/Genres";
import LoadingGrid from "../../components/LoadingGrid/LoadingGrid";
import BasicPagination from "../../components/Pagination/BasicPagination";
import SingleContent from "../../components/SingleContent/SingleContent";
import useGenre from "../../hooks/useGenre";

const Series = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialGenreId = Number(searchParams.get("genre")) || null;

  const [genres, setGenres] = useState([]);
  const [selectedGenres, setSelectedGenres] = useState([]);
  const [page, setPage] = useState(1);
  const [content, setContent] = useState([]);
  const [numOfPages, setNumOfPages] = useState(0);
  const [minRating, setMinRating] = useState(0);
  const [sortBy, setSortBy] = useState("popularity.desc");
  const [year, setYear] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!initialGenreId || !genres.length) return;
    const match = genres.find((g) => g.id === initialGenreId);
    if (match) {
      setSelectedGenres([match]);
      setGenres((prev) => prev.filter((g) => g.id !== initialGenreId));
    }
  }, [initialGenreId, genres.length]); // eslint-disable-line react-hooks/exhaustive-deps

  const genreforURL = useGenre(selectedGenres);

  const fetchSeries = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        api_key: process.env.REACT_APP_API_KEY,
        language: "en-US",
        sort_by: sortBy,
        include_adult: "false",
        include_null_first_air_dates: "false",
        page: String(page),
      });

      if (genreforURL) params.set("with_genres", genreforURL);
      if (minRating > 0) params.set("vote_average.gte", String(minRating));
      if (minRating > 0 || sortBy === "vote_average.desc") {
        params.set("vote_count.gte", "50");
      }
      if (year) params.set("first_air_date_year", year);

      const { data } = await axios.get(
        `https://api.themoviedb.org/3/discover/tv?${params.toString()}`
      );
      setContent(data.results || []);
      setNumOfPages(data.total_pages || 0);
    } catch (err) {
      console.error(err);
      setError("Failed to load TV series. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [genreforURL, page, minRating, sortBy, year]);

  useEffect(() => {
    window.scrollTo(0, 0);
    fetchSeries();
  }, [fetchSeries]);

  const handleReset = () => {
    setMinRating(0);
    setSortBy("popularity.desc");
    setYear("");
    setPage(1);
  };

  const handleSurpriseMe = () => {
    if (!content.length) return;
    const pick = content[Math.floor(Math.random() * content.length)];
    navigate(`/tv/${pick.id}`);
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
        <span className="pageTitle">Discover Series</span>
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

      <Genres
        type="tv"
        selectedGenres={selectedGenres}
        setSelectedGenres={setSelectedGenres}
        genres={genres}
        setGenres={setGenres}
        setPage={setPage}
      />
      <FilterBar
        type="tv"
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
            <Button color="inherit" size="small" onClick={fetchSeries}>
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
          {content.map((c) => (
            <SingleContent
              key={c.id}
              id={c.id}
              poster={c.poster_path}
              title={c.title || c.name}
              date={c.first_air_date || c.release_date}
              media_type="tv"
              vote_average={c.vote_average}
            />
          ))}
          {!error && content.length === 0 && (
            <p style={{ color: "#94a3b8", padding: "32px 0", gridColumn: "1 / -1" }}>
              No TV series match the selected filters.
            </p>
          )}
        </div>
      )}

      {numOfPages > 1 && !loading && (
        <BasicPagination page={page} setPage={setPage} numOfPages={numOfPages} />
      )}
    </div>
  );
};

export default Series;
