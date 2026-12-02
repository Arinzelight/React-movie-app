import axios from "axios";
import "./Trending.css";
import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Button,
  createTheme,
  ThemeProvider,
  ToggleButton,
  ToggleButtonGroup,
} from "@mui/material";
import LoadingGrid from "../../components/LoadingGrid/LoadingGrid";
import BasicPagination from "../../components/Pagination/BasicPagination";
import SingleContent from "../../components/SingleContent/SingleContent";

const darkTheme = createTheme({
  palette: {
    mode: "dark",
    primary: { main: "#60a5fa" },
  },
});

const Trending = () => {
  const [page, setPage] = useState(1);
  const [timeWindow, setTimeWindow] = useState("day");
  const [mediaFilter, setMediaFilter] = useState("all");
  const [content, setContent] = useState([]);
  const [numOfPages, setNumOfPages] = useState(10);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchTrending = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await axios.get(
        `https://api.themoviedb.org/3/trending/${mediaFilter}/${timeWindow}?api_key=${process.env.REACT_APP_API_KEY}&page=${page}`
      );
      setContent(data.results || []);
      setNumOfPages(data.total_pages || 10);
    } catch (err) {
      console.error(err);
      setError("Failed to load trending titles. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [mediaFilter, timeWindow, page]);

  useEffect(() => {
    window.scrollTo(0, 0);
    fetchTrending();
  }, [fetchTrending]);

  return (
    <div>
      <span className="pageTitle">
        Trending {timeWindow === "day" ? "Today" : "This Week"}
      </span>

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
          {content.map((c) => (
            <SingleContent
              key={`${c.media_type || mediaFilter}-${c.id}`}
              id={c.id}
              poster={c.poster_path}
              title={c.title || c.name}
              date={c.first_air_date || c.release_date}
              media_type={
                c.media_type || (mediaFilter === "all" ? "movie" : mediaFilter)
              }
              vote_average={c.vote_average}
            />
          ))}
        </div>
      )}

      {numOfPages > 1 && !loading && (
        <BasicPagination page={page} setPage={setPage} numOfPages={numOfPages} />
      )}
    </div>
  );
};

export default Trending;
