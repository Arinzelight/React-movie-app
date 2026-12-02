import React from "react";
import { useNavigate } from "react-router-dom";
import BookmarkIcon from "@mui/icons-material/Bookmark";
import BookmarkBorderIcon from "@mui/icons-material/BookmarkBorder";
import StarIcon from "@mui/icons-material/Star";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import { img_300, unavailable } from "../../config/config";
import useWatchlist from "../../hooks/useWatchlist";
import "./SingleContent.css";

const SingleContent = ({
  id,
  poster,
  title,
  date,
  media_type,
  vote_average,
}) => {
  const navigate = useNavigate();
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

  const handleOpenDetails = () => {
    navigate(`/${media_type}/${id}`);
  };

  const handleWatchlistClick = (e) => {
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
    <div
      className="media"
      role="button"
      tabIndex={0}
      onClick={handleOpenDetails}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleOpenDetails();
        }
      }}
    >
      <div className="posterWrapper">
        <span className={`ratingPill ${ratingClass}`}>
          <StarIcon sx={{ fontSize: 13 }} />
          {rating}
        </span>

        <Tooltip title={saved ? "Remove from Watchlist" : "Add to Watchlist"}>
          <IconButton
            size="small"
            className={`watchlistBtn ${saved ? "watchlistBtn--saved" : ""}`}
            onClick={handleWatchlistClick}
            aria-label={saved ? "Remove from Watchlist" : "Add to Watchlist"}
          >
            {saved ? (
              <BookmarkIcon sx={{ fontSize: 18 }} />
            ) : (
              <BookmarkBorderIcon sx={{ fontSize: 18 }} />
            )}
          </IconButton>
        </Tooltip>

        <img
          className="poster"
          src={poster ? `${img_300}${poster}` : unavailable}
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
    </div>
  );
};

export default SingleContent;
