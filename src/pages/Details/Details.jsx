import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import BookmarkIcon from "@mui/icons-material/Bookmark";
import BookmarkBorderIcon from "@mui/icons-material/BookmarkBorder";
import CloseIcon from "@mui/icons-material/Close";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import StarIcon from "@mui/icons-material/Star";
import {
  Alert,
  Button,
  Chip,
  Dialog,
  DialogContent,
  IconButton,
  Skeleton,
} from "@mui/material";
import Carousel from "../../components/Carousel/Carousel";
import SingleContent from "../../components/SingleContent/SingleContent";
import {
  img_300,
  img_500,
  img_original,
  unavailable,
} from "../../config/config";
import useWatchlist from "../../hooks/useWatchlist";
import "./Details.css";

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

  const [content, setContent] = useState(null);
  const [videos, setVideos] = useState([]);
  const [credits, setCredits] = useState({ cast: [], crew: [] });
  const [recommendations, setRecommendations] = useState([]);
  const [providers, setProviders] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [trailerOpen, setTrailerOpen] = useState(false);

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
    const [detailRes, videoRes, creditRes, recRes, providerRes] =
      await Promise.allSettled([
        axios.get(`${base}?api_key=${apiKey}&language=en-US`),
        axios.get(`${base}/videos?api_key=${apiKey}&language=en-US`),
        axios.get(`${base}/credits?api_key=${apiKey}&language=en-US`),
        axios.get(`${base}/recommendations?api_key=${apiKey}&language=en-US&page=1`),
        axios.get(`${base}/watch/providers?api_key=${apiKey}`),
      ]);

    if (detailRes.status === "rejected") {
      setError("Failed to load title details. Please try again.");
      setLoading(false);
      return;
    }

    setContent(detailRes.value.data);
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

    if (providerRes.status === "fulfilled") {
      const results = providerRes.value.data.results || {};
      setProviders(results.US || Object.values(results)[0] || null);
    } else {
      setProviders(null);
    }

    setLoading(false);
  }, [apiKey, id, mediaType]);

  useEffect(() => {
    window.scrollTo(0, 0);
    setTrailerOpen(false);
    fetchAllDetails();
  }, [fetchAllDetails]);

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
    const directors = (credits.crew || [])
      .filter((c) => c.job === "Director")
      .slice(0, 3)
      .map((c) => ({ name: c.name, role: "Director" }));
    return directors;
  }, [content, credits.crew, mediaType]);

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

  const streamProviders = providers?.flatrate || providers?.rent || [];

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
                    variant="outlined"
                    sx={{
                      color: "#e2e8f0",
                      borderColor: "rgba(255,255,255,0.25)",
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

      {streamProviders.length > 0 && (
        <section className="detailsSection">
          <h2 className="detailsSection__title">Where to Watch</h2>
          <div className="providersRow">
            {streamProviders.slice(0, 8).map((p) => (
              <div key={p.provider_id} className="providerChip">
                <img
                  src={`${img_300}${p.logo_path}`}
                  alt={p.provider_name}
                  className="providerChip__logo"
                />
                <span>{p.provider_name}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {credits.cast?.length > 0 && (
        <section className="detailsSection">
          <h2 className="detailsSection__title">Top Cast</h2>
          <Carousel id={id} media_type={mediaType} cast={credits.cast} />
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
    </div>
  );
};

export default Details;
