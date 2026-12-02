import axios from "axios";
import { useCallback, useEffect, useState } from "react";
import { Alert, Button } from "@mui/material";
import FilterBar from "../../components/FilterBar/FilterBar";
import Genres from "../../components/Genres/Genres";
import LoadingGrid from "../../components/LoadingGrid/LoadingGrid";
import BasicPagination from "../../components/Pagination/BasicPagination";
import SingleContent from "../../components/SingleContent/SingleContent";
import useGenre from "../../hooks/useGenre";

const Series = () => {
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

  return (
    <div>
      <span className="pageTitle">Discover Series</span>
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
            <p style={{ color: "#94a3b8", padding: "32px 0" }}>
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
