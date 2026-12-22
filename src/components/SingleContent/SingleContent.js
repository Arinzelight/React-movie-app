"use client";

import React from "react";
import Link from "next/link";
import BookmarkIcon from "@mui/icons-material/Bookmark";
import BookmarkBorderIcon from "@mui/icons-material/BookmarkBorder";
import StarIcon from "@mui/icons-material/Star";
import { img_300, unavailable } from "../../config/config";
import useWatchlist from "../../hooks/useWatchlist";
import { titlePath } from "../../lib/slug";
import "./SingleContent.css";

const SingleContent = ({
  id,
  poster,
  title,
  date,
  media_type,
  vote_average,
}) => {
  const { isInWatchlist, toggleWatchlist } = useWatchlist();
  const saved = isInWatchlist(id, media_type);

  const rating =
    typeof vote_average === "number" && vote_average > 0
      ? vote_average.toFixed(1)
      : "N/A";

  const ratingClass =
    vote_average >= 7.5
      ? "ratingPill--high"
      : vote_average >= 6
        ? "ratingPill--mid"
        : "ratingPill--low";

  const handleWatchlistClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWatchlist({
      id,
      poster,
      title,
      date,
      media_type,
      vote_average,
    });
  };

  return (
    <div className="media">
      {/* Plain button + native tooltip: these cards render 20+ times per page,
          so they stay light (no MUI Tooltip/IconButton). */}
      <button
        type="button"
        className={`watchlistBtn ${saved ? "watchlistBtn--saved" : ""}`}
        onClick={handleWatchlistClick}
        aria-label={
          saved ? `Remove ${title} from Watchlist` : `Add ${title} to Watchlist`
        }
        aria-pressed={saved}
        title={saved ? "Remove from Watchlist" : "Add to Watchlist"}
      >
        {saved ? (
          <BookmarkIcon sx={{ fontSize: 18 }} />
        ) : (
          <BookmarkBorderIcon sx={{ fontSize: 18 }} />
        )}
      </button>

      <Link href={titlePath(media_type, id, title)} className="media__link">
        <div className="posterWrapper">
          <span className={`ratingPill ${ratingClass}`}>
            <StarIcon sx={{ fontSize: 13 }} />
            {rating}
          </span>

          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="poster"
            src={poster ? `${img_300}${poster}` : unavailable}
            width={300}
            height={450}
            alt={title}
            loading="lazy"
          />
        </div>

        <b className="title" title={title}>
          {title}
        </b>
        <span className="subTitle">
          <span className="mediaTypeTag">
            {media_type === "tv" ? "TV Series" : "Movie"}
          </span>
          <span>{date ? date.substring(0, 4) : "—"}</span>
        </span>
      </Link>
    </div>
  );
};

export default SingleContent;
