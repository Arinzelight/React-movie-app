import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import BookmarkIcon from "@mui/icons-material/Bookmark";
import BookmarkBorderIcon from "@mui/icons-material/BookmarkBorder";
import CloseIcon from "@mui/icons-material/Close";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import ShareIcon from "@mui/icons-material/Share";
import StarIcon from "@mui/icons-material/Star";
import TvIcon from "@mui/icons-material/Tv";
import {
  Alert,
  Button,
  Chip,
  createTheme,
  Dialog,
  DialogContent,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Skeleton,
  Snackbar,
  ThemeProvider,
} from "@mui/material";
import Carousel from "../../components/Carousel/Carousel";
import SingleContent from "../../components/SingleContent/SingleContent";
import WhereToWatch from "../../components/WhereToWatch/WhereToWatch";
import {
  img_300,
  img_500,
  img_original,
  unavailable,
  unavailableLandscape,
} from "../../config/config";
import useRecentlyViewed from "../../hooks/useRecentlyViewed";
import useWatchlist from "../../hooks/useWatchlist";
import "./Details.css";

const darkTheme = createTheme({
  palette: {
    mode: "dark",
    primary: { main: "#60a5fa" },
  },
});

const formatRuntime = (minutes) => {
  if (!minutes || minutes <= 0) return null;
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`;
};

const formatCurrency = (amount) => {
  if (!amount || amount <= 0) return null;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
};

const Details = ({ mediaType: propMediaType }) => {
  const { id, media_type: paramMediaType } = useParams();
  const mediaType = propMediaType || paramMediaType;
  const navigate = useNavigate();
  const { isInWatchlist, toggleWatchlist } = useWatchlist();
  const { addRecentlyViewed } = useRecentlyViewed();

  const [content, setContent] = useState(null);
  const [videos, setVideos] = useState([]);
  const [credits, setCredits] = useState({ cast: [], crew: [] });
  const [recommendations, setRecommendations] = useState([]);
  const [providers, setProviders] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [selectedSeason, setSelectedSeason] = useState(1);
  const [episodes, setEpisodes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [trailerOpen, setTrailerOpen] = useState(false);
  const [shareToast, setShareToast] = useState(false);
  const whereToWatchRef = useRef(null);

  const apiKey = process.env.REACT_APP_API_KEY;

  const fetchAllDetails = useCallback(async () => {
    if (!id || !["movie", "tv"].includes(mediaType)) {
      setError("Invalid media type or ID.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    const base = `https://api.themoviedb.org/3/${mediaType}/${id}`;
    const [detailRes, videoRes, creditRes, recRes, providerRes, reviewRes] =
      await Promise.allSettled([
        axios.get(`${base}?api_key=${apiKey}&language=en-US`),
        axios.get(`${base}/videos?api_key=${apiKey}&language=en-US`),
        axios.get(`${base}/credits?api_key=${apiKey}&language=en-US`),
        axios.get(`${base}/recommendations?api_key=${apiKey}&language=en-US&page=1`),
        axios.get(`${base}/watch/providers?api_key=${apiKey}`),
        axios.get(`${base}/reviews?api_key=${apiKey}&language=en-US&page=1`),
      ]);

    if (detailRes.status === "rejected") {
      setError("Failed to load title details. Please try again.");
      setLoading(false);
      return;
    }

    const detailData = detailRes.value.data;
    setContent(detailData);
    setVideos(
      videoRes.status === "fulfilled" ? videoRes.value.data.results || [] : []
    );
    setCredits(
      creditRes.status === "fulfilled"
        ? creditRes.value.data
        : { cast: [], crew: [] }
    );
    setRecommendations(
      recRes.status === "fulfilled"
        ? (recRes.value.data.results || []).slice(0, 12)
        : []
    );
    setReviews(
      reviewRes.status === "fulfilled"
        ? (reviewRes.value.data.results || []).slice(0, 4)
        : []
    );

    if (providerRes.status === "fulfilled") {
      setProviders(providerRes.value.data.results || null);
    } else {
      setProviders(null);
    }

    if (mediaType === "tv" && detailData.seasons?.length) {
      const firstRealSeason =
        detailData.seasons.find((s) => s.season_number > 0)?.season_number ??
        detailData.seasons[0].season_number;
      setSelectedSeason(firstRealSeason);
    }

    addRecentlyViewed({
      id: detailData.id,
      poster: detailData.poster_path,
      title: detailData.title || detailData.name,
      date: detailData.release_date || detailData.first_air_date,
      media_type: mediaType,
      vote_average: detailData.vote_average,
    });

    setLoading(false);
  }, [apiKey, id, mediaType, addRecentlyViewed]);

  useEffect(() => {
    window.scrollTo(0, 0);
    setTrailerOpen(false);
    fetchAllDetails();
  }, [fetchAllDetails]);

  useEffect(() => {
    if (mediaType !== "tv" || !id || selectedSeason === undefined) return;
    let active = true;
    axios
      .get(
        `https://api.themoviedb.org/3/tv/${id}/season/${selectedSeason}?api_key=${apiKey}&language=en-US`
      )
      .then(({ data }) => {
        if (active) setEpisodes(data.episodes || []);
      })
      .catch(() => {
        if (active) setEpisodes([]);
      });
    return () => {
      active = false;
    };
  }, [apiKey, id, mediaType, selectedSeason]);

  const trailerKey = useMemo(() => {
    const youtubeVideos = videos.filter((v) => v.site === "YouTube");
    const officialTrailer = youtubeVideos.find(
      (v) => v.type === "Trailer" && v.official
    );
    const anyTrailer = youtubeVideos.find((v) => v.type === "Trailer");
    const teaser = youtubeVideos.find((v) => v.type === "Teaser");
    return (
      officialTrailer?.key ||
      anyTrailer?.key ||
      teaser?.key ||
      youtubeVideos[0]?.key ||
      null
    );
  }, [videos]);

  const keyCrew = useMemo(() => {
    if (!content) return [];
    if (mediaType === "tv" && content.created_by?.length) {
      return content.created_by.map((c) => ({
        name: c.name,
        role: "Creator",
      }));
    }
    return (credits.crew || [])
      .filter((c) => c.job === "Director")
      .slice(0, 3)
      .map((c) => ({ name: c.name, role: "Director" }));
  }, [content, credits.crew, mediaType]);

  const handleShare = async () => {
    const title = content?.title || content?.name || "Check this out";
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        // fallback to clipboard
      }
    }
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(url);
      setShareToast(true);
    }
  };

  if (loading) {
    return (
      <div className="detailsPage">
        <Skeleton
          variant="rectangular"
          height={360}
          sx={{ bgcolor: "rgba(255,255,255,0.08)", borderRadius: "16px", mb: 3 }}
        />
        <Skeleton
          variant="text"
          width="45%"
          height={44}
          sx={{ bgcolor: "rgba(255,255,255,0.1)", mb: 1 }}
        />
        <Skeleton
          variant="text"
          width="80%"
          height={28}
          sx={{ bgcolor: "rgba(255,255,255,0.07)" }}
        />
      </div>
    );
  }

  if (error || !content) {
    return (
      <div className="detailsPage">
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate(-1)}
          sx={{ color: "#e2e8f0", mb: 2 }}
        >
          Back
        </Button>
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={fetchAllDetails}>
              Retry
            </Button>
          }
        >
          {error || "Title not found."}
        </Alert>
      </div>
    );
  }

  const title = content.title || content.name;
  const releaseDate = content.release_date || content.first_air_date;
  const year = releaseDate ? releaseDate.substring(0, 4) : "—";
  const runtime =
    mediaType === "movie"
      ? formatRuntime(content.runtime)
      : formatRuntime(content.episode_run_time?.[0]);
  const saved = isInWatchlist(content.id, mediaType);

  const rating =
    typeof content.vote_average === "number" && content.vote_average > 0
      ? content.vote_average.toFixed(1)
      : "N/A";

  const hasProviders = providers && Object.keys(providers).length > 0;

  return (
    <div className="detailsPage">
      <Button
        startIcon={<ArrowBackIcon />}
        onClick={() => navigate(-1)}
        className="detailsBackBtn"
      >
        Back
      </Button>

      <div
        className="detailsHero"
        style={{
          backgroundImage: content.backdrop_path
            ? `url(${img_original}${content.backdrop_path})`
            : "none",
        }}
      >
        <div className="detailsHero__overlay" />
        <div className="detailsHero__content">
          <img
            src={
              content.poster_path
                ? `${img_500}${content.poster_path}`
                : unavailable
            }
            alt={title}
            className="detailsHero__poster"
          />

          <div className="detailsHero__info">
            <div className="detailsHero__badges">
              <span className="detailsRatingBadge">
                <StarIcon sx={{ fontSize: 18, color: "#fbbf24" }} />
                <strong>{rating}</strong>
                {content.vote_count > 0 && (
                  <span className="detailsVoteCount">
                    ({content.vote_count.toLocaleString()} votes)
                  </span>
                )}
              </span>
              {content.status && (
                <Chip
                  label={content.status}
                  size="small"
                  sx={{
                    bgcolor: "rgba(255,255,255,0.12)",
                    color: "#e2e8f0",
                  }}
                />
              )}
              <Chip
                label={mediaType === "tv" ? "TV Series" : "Movie"}
                size="small"
                sx={{
                  bgcolor: "rgba(59,130,246,0.25)",
                  color: "#93c5fd",
                }}
              />
            </div>

            <h1 className="detailsHero__title">
              {title} <span className="detailsHero__year">({year})</span>
            </h1>

            {content.tagline && (
              <p className="detailsHero__tagline">“{content.tagline}”</p>
            )}

            <div className="detailsHero__meta">
              {releaseDate && <span>{releaseDate}</span>}
              {runtime && <span>• {runtime}</span>}
              {mediaType === "tv" && content.number_of_seasons && (
                <span>
                  • {content.number_of_seasons} Season
                  {content.number_of_seasons > 1 ? "s" : ""} (
                  {content.number_of_episodes} Episodes)
                </span>
              )}
            </div>

            {content.genres?.length > 0 && (
              <div className="detailsHero__genres">
                {content.genres.map((g) => (
                  <Chip
                    key={g.id}
                    label={g.name}
                    size="small"
                    clickable
                    variant="outlined"
                    onClick={() =>
                      navigate(
                        `/${mediaType === "tv" ? "series" : "movies"}?genre=${g.id}`
                      )
                    }
                    sx={{
                      color: "#e2e8f0",
                      borderColor: "rgba(255,255,255,0.25)",
                      "&:hover": { bgcolor: "rgba(255,255,255,0.12)" },
                    }}
                  />
                ))}
              </div>
            )}

            <div className="detailsHero__actions">
              {trailerKey && (
                <Button
                  variant="contained"
                  color="error"
                  startIcon={<PlayArrowIcon />}
                  onClick={() => setTrailerOpen(true)}
                >
                  Watch Trailer
                </Button>
              )}

              {hasProviders && (
                <Button
                  variant="outlined"
                  startIcon={<TvIcon />}
                  onClick={() =>
                    whereToWatchRef.current?.scrollIntoView({
                      behavior: "smooth",
                    })
                  }
                  sx={{
                    borderColor: "rgba(96,165,250,0.5)",
                    color: "#bfdbfe",
                  }}
                >
                  Where to Watch
                </Button>
              )}

              <Button
                variant={saved ? "contained" : "outlined"}
                color={saved ? "warning" : "inherit"}
                startIcon={saved ? <BookmarkIcon /> : <BookmarkBorderIcon />}
                onClick={() =>
                  toggleWatchlist({
                    id: content.id,
                    poster: content.poster_path,
                    title,
                    date: releaseDate,
                    media_type: mediaType,
                    vote_average: content.vote_average,
                  })
                }
                sx={{
                  borderColor: "rgba(255,255,255,0.35)",
                  color: saved ? "#111827" : "#f8fafc",
                }}
              >
                {saved ? "In Watchlist" : "Add to Watchlist"}
              </Button>

              <Button
                variant="outlined"
                startIcon={<ShareIcon />}
                onClick={handleShare}
                sx={{
                  borderColor: "rgba(255,255,255,0.3)",
                  color: "#f8fafc",
                }}
              >
                Share
              </Button>

              {content.homepage && (
                <Button
                  variant="text"
                  href={content.homepage}
                  target="_blank"
                  rel="noopener noreferrer"
                  endIcon={<OpenInNewIcon />}
                  sx={{ color: "#93c5fd" }}
                >
                  Official Site
                </Button>
              )}
            </div>

            <div className="detailsHero__overview">
              <h3>Overview</h3>
              <p>{content.overview || "No overview available."}</p>
            </div>

            {(keyCrew.length > 0 ||
              formatCurrency(content.budget) ||
              formatCurrency(content.revenue)) && (
              <div className="detailsFacts">
                {keyCrew.map((person, idx) => (
                  <div key={`${person.name}-${idx}`} className="detailsFact">
                    <span className="detailsFact__label">{person.role}</span>
                    <span className="detailsFact__value">{person.name}</span>
                  </div>
                ))}
                {formatCurrency(content.budget) && (
                  <div className="detailsFact">
                    <span className="detailsFact__label">Budget</span>
                    <span className="detailsFact__value">
                      {formatCurrency(content.budget)}
                    </span>
                  </div>
                )}
                {formatCurrency(content.revenue) && (
                  <div className="detailsFact">
                    <span className="detailsFact__label">Revenue</span>
                    <span className="detailsFact__value">
                      {formatCurrency(content.revenue)}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {hasProviders && (
        <WhereToWatch ref={whereToWatchRef} results={providers} title={title} />
      )}

      {credits.cast?.length > 0 && (
        <section className="detailsSection">
          <h2 className="detailsSection__title">Top Cast</h2>
          <Carousel id={id} media_type={mediaType} cast={credits.cast} />
        </section>
      )}

      {mediaType === "tv" && content.seasons?.length > 0 && (
        <section className="detailsSection">
          <div className="seasonHeader">
            <h2 className="detailsSection__title" style={{ margin: 0 }}>
              Episodes
            </h2>
            <ThemeProvider theme={darkTheme}>
              <FormControl size="small" sx={{ minWidth: 180 }}>
                <InputLabel>Season</InputLabel>
                <Select
                  value={selectedSeason}
                  label="Season"
                  onChange={(e) => setSelectedSeason(e.target.value)}
                >
                  {content.seasons.map((s) => (
                    <MenuItem key={s.id} value={s.season_number}>
                      {s.name} ({s.episode_count} eps)
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </ThemeProvider>
          </div>

          <div className="episodesList">
            {episodes.map((ep) => (
              <div key={ep.id} className="episodeCard">
                <img
                  src={
                    ep.still_path
                      ? `${img_300}${ep.still_path}`
                      : unavailableLandscape
                  }
                  alt={ep.name}
                  className="episodeCard__still"
                  loading="lazy"
                />
                <div className="episodeCard__body">
                  <div className="episodeCard__top">
                    <strong>
                      E{ep.episode_number}. {ep.name}
                    </strong>
                    {ep.runtime && (
                      <span className="episodeCard__meta">{ep.runtime}m</span>
                    )}
                  </div>
                  {ep.air_date && (
                    <span className="episodeCard__meta">{ep.air_date}</span>
                  )}
                  <p className="episodeCard__overview">
                    {ep.overview || "No episode description available."}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {reviews.length > 0 && (
        <section className="detailsSection">
          <h2 className="detailsSection__title">User Reviews</h2>
          <div className="reviewsGrid">
            {reviews.map((rev) => (
              <div key={rev.id} className="reviewCard">
                <div className="reviewCard__header">
                  <strong>{rev.author}</strong>
                  {rev.author_details?.rating && (
                    <span className="reviewCard__rating">
                      <StarIcon sx={{ fontSize: 14, color: "#fbbf24" }} />
                      {rev.author_details.rating}/10
                    </span>
                  )}
                </div>
                <p className="reviewCard__content">
                  {rev.content.length > 360
                    ? `${rev.content.slice(0, 360)}...`
                    : rev.content}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {recommendations.length > 0 && (
        <section className="detailsSection">
          <h2 className="detailsSection__title">Recommended For You</h2>
          <div className="trending">
            {recommendations.map((item) => (
              <SingleContent
                key={item.id}
                id={item.id}
                poster={item.poster_path}
                title={item.title || item.name}
                date={item.first_air_date || item.release_date}
                media_type={item.media_type || mediaType}
                vote_average={item.vote_average}
              />
            ))}
          </div>
        </section>
      )}

      <Dialog
        open={trailerOpen}
        onClose={() => setTrailerOpen(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: { bgcolor: "#0f172a", color: "#fff", borderRadius: 2 },
        }}
      >
        <div className="trailerDialogHeader">
          <span>{title} — Trailer</span>
          <IconButton
            onClick={() => setTrailerOpen(false)}
            sx={{ color: "#e2e8f0" }}
            aria-label="Close trailer"
          >
            <CloseIcon />
          </IconButton>
        </div>
        <DialogContent sx={{ p: 0 }}>
          {trailerKey && (
            <div className="trailerAspect">
              <iframe
                title={`${title} trailer`}
                src={`https://www.youtube.com/embed/${trailerKey}?autoplay=1`}
                allow="autoplay; encrypted-media; fullscreen"
                allowFullScreen
              />
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Snackbar
        open={shareToast}
        autoHideDuration={2500}
        onClose={() => setShareToast(false)}
        message="Link copied to clipboard"
      />
    </div>
  );
};

export default Details;
