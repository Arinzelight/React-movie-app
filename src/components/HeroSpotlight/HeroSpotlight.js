"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import CloseIcon from "@mui/icons-material/Close";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import StarIcon from "@mui/icons-material/Star";
import { Button, Chip, Dialog, DialogContent, IconButton } from "@mui/material";
import { img_original } from "../../config/config";
import { tmdbGet } from "../../lib/tmdbClient";
import { titlePath } from "../../lib/slug";
import "../../views/Details/Details.css";
import "./HeroSpotlight.css";

const HeroSpotlight = ({ items = [] }) => {
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [trailerKey, setTrailerKey] = useState(null);
  const [trailerOpen, setTrailerOpen] = useState(false);

  const featured = items.slice(0, 5);

  useEffect(() => {
    if (featured.length <= 1 || paused) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % featured.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [featured.length, paused]);

  if (!featured.length) return null;

  const active = featured[index] || featured[0];
  const mediaType = active.media_type || "movie";
  const title = active.title || active.name;
  const detailsHref = titlePath(mediaType, active.id, title);
  const year = (active.release_date || active.first_air_date || "").substring(
    0,
    4,
  );
  const rating =
    typeof active.vote_average === "number" && active.vote_average > 0
      ? active.vote_average.toFixed(1)
      : "N/A";

  const handleWatchTrailer = async () => {
    try {
      const data = await tmdbGet(`/${mediaType}/${active.id}/videos`);
      const yt = (data.results || []).filter((v) => v.site === "YouTube");
      const key =
        yt.find((v) => v.type === "Trailer" && v.official)?.key ||
        yt.find((v) => v.type === "Trailer")?.key ||
        yt[0]?.key ||
        null;
      if (key) {
        setTrailerKey(key);
        setTrailerOpen(true);
      } else {
        router.push(detailsHref);
      }
    } catch {
      router.push(detailsHref);
    }
  };

  return (
    <div
      className="heroSpotlight"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      style={{
        backgroundImage: active.backdrop_path
          ? `url(${img_original}${active.backdrop_path})`
          : "none",
      }}
    >
      <div className="heroSpotlight__overlay" />

      <div className="heroSpotlight__content">
        <div className="heroSpotlight__badges">
          <Chip
            label={`#${index + 1} Trending`}
            size="small"
            color="error"
            sx={{ fontWeight: 700 }}
          />
          <Chip
            label={mediaType === "tv" ? "TV Series" : "Movie"}
            size="small"
            sx={{ bgcolor: "rgba(255,255,255,0.14)", color: "#fff" }}
          />
          <span className="heroSpotlight__rating">
            <StarIcon sx={{ fontSize: 16, color: "#fbbf24" }} />
            {rating}
          </span>
          {year && <span className="heroSpotlight__year">{year}</span>}
        </div>

        <h2 className="heroSpotlight__title">
          <Link href={detailsHref}>{title}</Link>
        </h2>
        <p className="heroSpotlight__overview">{active.overview}</p>

        <div className="heroSpotlight__actions">
          <Button
            variant="contained"
            color="error"
            startIcon={<PlayArrowIcon />}
            onClick={handleWatchTrailer}
          >
            Watch Trailer
          </Button>
          <Button
            variant="outlined"
            startIcon={<InfoOutlinedIcon />}
            component={Link}
            href={detailsHref}
            sx={{
              color: "#fff",
              borderColor: "rgba(255,255,255,0.4)",
              "&:hover": {
                borderColor: "#fff",
                bgcolor: "rgba(255,255,255,0.1)",
              },
            }}
          >
            View Details
          </Button>
        </div>

        <div className="heroSpotlight__dots">
          {featured.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              className={`heroSpotlight__dot ${
                idx === index ? "heroSpotlight__dot--active" : ""
              }`}
              onClick={() => setIndex(idx)}
              aria-label={`Show trending item ${idx + 1}`}
            />
          ))}
        </div>
      </div>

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

export default HeroSpotlight;
