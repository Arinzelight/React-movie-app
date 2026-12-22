import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import DownloadIcon from "@mui/icons-material/Download";
import GavelIcon from "@mui/icons-material/Gavel";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import { Alert, Button, Chip, Skeleton } from "@mui/material";
import {
  archiveEmbed,
  archivePage,
  getFreeFilm,
  isOpenLicense,
  licenseLabel,
} from "../../services/archive";
import "../Details/Details.css";
import "../../components/WhereToWatch/WhereToWatch.css";
import "./FreeMovies.css";
import "./FreeMovieDetails.css";

const DESCRIPTION_LIMIT = 700;

const FreeMovieDetails = () => {
  const { identifier } = useParams();
  const navigate = useNavigate();
  const [film, setFilm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expanded, setExpanded] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    window.scrollTo(0, 0);
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    setExpanded(false);
    getFreeFilm(identifier, { signal: controller.signal })
      .then((data) => {
        setFilm(data);
        setLoading(false);
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        setError("Couldn't load this film from the Internet Archive.");
        setLoading(false);
      });
    return () => controller.abort();
  }, [identifier, reloadKey]);

  const backButton = (
    <Button
      startIcon={<ArrowBackIcon />}
      onClick={() => navigate(-1)}
      className="detailsBackBtn"
    >
      Back
    </Button>
  );

  if (loading) {
    return (
      <div className="detailsPage">
        {backButton}
        <Skeleton
          variant="rectangular"
          sx={{
            bgcolor: "rgba(255,255,255,0.08)",
            borderRadius: "16px",
            aspectRatio: "16 / 9",
            height: "auto",
            mb: 3,
          }}
        />
        <Skeleton
          variant="text"
          width="45%"
          height={44}
          sx={{ bgcolor: "rgba(255,255,255,0.1)" }}
        />
      </div>
    );
  }

  if (error || !film) {
    return (
      <div className="detailsPage">
        {backButton}
        <Alert
          severity="error"
          action={
            <Button
              color="inherit"
              size="small"
              onClick={() => setReloadKey((k) => k + 1)}
            >
              Retry
            </Button>
          }
        >
          {error || "Film not found."}
        </Alert>
      </div>
    );
  }

  const openLicense = isOpenLicense(film.licenseUrl || "");
  const description =
    !expanded && film.description.length > DESCRIPTION_LIMIT
      ? `${film.description.slice(0, DESCRIPTION_LIMIT)}…`
      : film.description;

  return (
    <div className="detailsPage">
      {backButton}

      <div className="freeDetails__player">
        <iframe
          title={`${film.title} player`}
          src={archiveEmbed(film.identifier)}
          allow="fullscreen"
          allowFullScreen
        />
      </div>

      <div className="freeDetails__head">
        <h1 className="freeDetails__title">
          {film.title}
          {film.year && <span className="detailsHero__year"> ({film.year})</span>}
        </h1>
        <div className="freeDetails__chips">
          <Chip
            icon={<GavelIcon sx={{ fontSize: 16 }} />}
            label={licenseLabel(film.licenseUrl)}
            size="small"
            component={film.licenseUrl ? "a" : "div"}
            href={film.licenseUrl || undefined}
            target="_blank"
            rel="noopener noreferrer"
            clickable={Boolean(film.licenseUrl)}
            sx={{
              bgcolor: openLicense
                ? "rgba(16,185,129,0.2)"
                : "rgba(248,113,113,0.2)",
              color: openLicense ? "#6ee7b7" : "#fca5a5",
            }}
          />
          {film.runtime && (
            <Chip
              label={film.runtime}
              size="small"
              sx={{ bgcolor: "rgba(255,255,255,0.1)", color: "#e2e8f0" }}
            />
          )}
          {film.creator && (
            <Chip
              label={film.creator}
              size="small"
              sx={{ bgcolor: "rgba(255,255,255,0.1)", color: "#e2e8f0" }}
            />
          )}
        </div>
      </div>

      <section className="detailsSection">
        <h2 className="detailsSection__title">Download</h2>
        {!openLicense ? (
          <Alert severity="warning">
            This item has no public-domain or Creative Commons license on
            record, so we don't offer downloads for it here.
          </Alert>
        ) : film.downloads.length === 0 ? (
          <p className="whereToWatch__empty">
            No downloadable video files for this title.
          </p>
        ) : (
          <div className="freeDetails__downloads">
            {film.downloads.map((file) => (
              <a
                key={file.name}
                href={file.url}
                className="freeDownload"
                target="_blank"
                rel="noopener noreferrer"
                download
              >
                <DownloadIcon />
                <span className="freeDownload__text">
                  <strong>
                    {file.format}
                    {file.height ? ` · ${file.height}p` : ""}
                  </strong>
                  <span>
                    {file.name.split(".").pop().toUpperCase()}
                    {file.size ? ` · ${file.size}` : ""}
                  </span>
                </span>
              </a>
            ))}
          </div>
        )}
        <p className="whereToWatch__attribution">
          Files are served directly by the{" "}
          <a
            href={archivePage(film.identifier)}
            target="_blank"
            rel="noopener noreferrer"
          >
            Internet Archive <OpenInNewIcon sx={{ fontSize: 12 }} />
          </a>
          . License information is provided by the uploader. Check the
          license before reusing a film commercially.
        </p>
      </section>

      {film.description && (
        <section className="detailsSection">
          <h2 className="detailsSection__title">About</h2>
          <p className="freeDetails__description">{description}</p>
          {film.description.length > DESCRIPTION_LIMIT && (
            <Button size="small" onClick={() => setExpanded((v) => !v)}>
              {expanded ? "Show less" : "Read more"}
            </Button>
          )}
        </section>
      )}

      {film.subjects.length > 0 && (
        <div className="freeDetails__subjects">
          {film.subjects.map((s) => (
            <Chip
              key={s}
              label={s}
              size="small"
              variant="outlined"
              sx={{ color: "#cbd5e1", borderColor: "rgba(255,255,255,0.2)" }}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default FreeMovieDetails;
