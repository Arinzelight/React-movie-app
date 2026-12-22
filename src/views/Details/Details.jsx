"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import BookmarkIcon from "@mui/icons-material/Bookmark";
import BookmarkBorderIcon from "@mui/icons-material/BookmarkBorder";
import CloseIcon from "@mui/icons-material/Close";
import DownloadIcon from "@mui/icons-material/Download";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import ShareIcon from "@mui/icons-material/Share";
import StarIcon from "@mui/icons-material/Star";
import {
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
  Snackbar,
  ThemeProvider,
} from "@mui/material";
import Carousel from "../../components/Carousel/Carousel";
import SingleContent from "../../components/SingleContent/SingleContent";
import AdSlot from "../../components/AdSlot/AdSlot";
import Backdrop from "../../components/Backdrop/Backdrop";
import { genreById, genrePath } from "../../lib/genres";
import WhereToWatch from "../../components/WhereToWatch/WhereToWatch";
import {
  img_300,
  img_342,
  img_500,
  unavailable,
  unavailableLandscape,
} from "../../config/config";
import useRecentlyViewed from "../../hooks/useRecentlyViewed";
import useWatchlist from "../../hooks/useWatchlist";
import { tmdbGet } from "../../lib/tmdbClient";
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

const firstSeasonNumber = (seasons = []) =>
  seasons.find((s) => s.season_number > 0)?.season_number ??
  seasons[0]?.season_number ??
  1;

/**
 * Movie / TV details. `content` is the TMDB detail response fetched on the
 * server with videos, credits, recommendations, watch/providers and reviews
 * appended, so the whole page is in the initial HTML.
 */
const Details = ({
  mediaType,
  content,
  freeDownload = null,
  watchText = [],
}) => {
  const id = content.id;
  const { isInWatchlist, toggleWatchlist } = useWatchlist();
  const { addRecentlyViewed } = useRecentlyViewed();

  const videos = content.videos?.results || [];
  const credits = content.credits || { cast: [], crew: [] };
  const recommendations = (content.recommendations?.results || []).slice(0, 12);
  const providers = content["watch/providers"]?.results || null;
  const reviews = (content.reviews?.results || []).slice(0, 4);

  const [selectedSeason, setSelectedSeason] = useState(() =>
    firstSeasonNumber(content.seasons),
  );
  const [episodes, setEpisodes] = useState([]);
  const [trailerOpen, setTrailerOpen] = useState(false);
  const [shareToast, setShareToast] = useState(false);
  const whereToWatchRef = useRef(null);

  useEffect(() => {
    addRecentlyViewed({
      id: content.id,
      poster: content.poster_path,
      title: content.title || content.name,
      date: content.release_date || content.first_air_date,
      media_type: mediaType,
      vote_average: content.vote_average,
    });
  }, [addRecentlyViewed, content, mediaType]);

  useEffect(() => {
    if (mediaType !== "tv" || !content.seasons?.length) return;
    const controller = new AbortController();
    tmdbGet(
      `/tv/${id}/season/${selectedSeason}`,
      {},
      { signal: controller.signal },
    )
      .then((data) => setEpisodes(data.episodes || []))
      .catch(() => {
        if (!controller.signal.aborted) setEpisodes([]);
      });
    return () => controller.abort();
  }, [id, mediaType, content.seasons, selectedSeason]);

  const trailerKey = useMemo(() => {
    const youtubeVideos = videos.filter((v) => v.site === "YouTube");
    const officialTrailer = youtubeVideos.find(
      (v) => v.type === "Trailer" && v.official,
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
      <div className="detailsHero">
        <Backdrop path={content.backdrop_path} priority />
        <div className="detailsHero__overlay" />
        <div className="detailsHero__content">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={
              content.poster_path
                ? `${img_342}${content.poster_path}`
                : unavailable
            }
            srcSet={
              content.poster_path
                ? `${img_342}${content.poster_path} 342w, ${img_500}${content.poster_path} 500w`
                : undefined
            }
            sizes="(max-width: 700px) 200px, 280px"
            width={500}
            height={750}
            alt={`${title} poster`}
            className="detailsHero__poster"
            fetchPriority="high"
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
                    component={Link}
                    href={
                      genreById(mediaType, g.id)
                        ? genrePath(mediaType, genreById(mediaType, g.id))
                        : `/${mediaType === "tv" ? "series" : "movies"}?genre=${g.id}`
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

              {freeDownload ? (
                <Button
                  variant="contained"
                  color="success"
                  startIcon={<DownloadIcon />}
                  component={Link}
                  href={`/free/${encodeURIComponent(freeDownload.identifier)}#download`}
                >
                  Free Download
                </Button>
              ) : (
                hasProviders && (
                  <Button
                    variant="outlined"
                    startIcon={<DownloadIcon />}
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
                    Watch &amp; Download
                  </Button>
                )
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
              <h2>Overview</h2>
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

      {freeDownload && (
        <section className="detailsSection freeBanner">
          <div className="freeBanner__text">
            <strong>{title} is free to watch and download</strong>
            <span>
              This film is{" "}
              {freeDownload.license === "Public Domain"
                ? "in the public domain"
                : `released under ${freeDownload.license}`}
              , hosted by the Internet Archive.
            </span>
          </div>
          <Button
            variant="contained"
            color="success"
            startIcon={<DownloadIcon />}
            component={Link}
            href={`/free/${encodeURIComponent(freeDownload.identifier)}#download`}
          >
            Download Free
          </Button>
        </section>
      )}

      {hasProviders ? (
        <WhereToWatch
          ref={whereToWatchRef}
          results={providers}
          title={title}
          summary={watchText}
        />
      ) : (
        watchText.length > 0 && (
          <section className="detailsSection" ref={whereToWatchRef}>
            <h2 className="detailsSection__title">Where to Watch {title}</h2>
            <p className="whereToWatch__summary">{watchText.join(" ")}</p>
          </section>
        )
      )}

      <AdSlot position="inContent" />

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
                <InputLabel id="season-select-label">Season</InputLabel>
                <Select
                  labelId="season-select-label"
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

      {recommendations.length > 0 && <AdSlot position="inFeed" />}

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
