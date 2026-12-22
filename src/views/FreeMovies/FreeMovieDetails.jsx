"use client";

import React, { useState } from "react";
import DownloadIcon from "@mui/icons-material/Download";
import GavelIcon from "@mui/icons-material/Gavel";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import { Alert, Button, Chip } from "@mui/material";
import AdSlot from "../../components/AdSlot/AdSlot";
import {
  archiveEmbed,
  archivePage,
  isOpenLicense,
  licenseLabel,
} from "../../services/archive";
import "../Details/Details.css";
import "../../components/WhereToWatch/WhereToWatch.css";
import "./FreeMovies.css";
import "./FreeMovieDetails.css";

const DESCRIPTION_LIMIT = 700;

/** Free film page. `film` comes from getFreeFilm() on the server. */
const FreeMovieDetails = ({ film }) => {
  const [expanded, setExpanded] = useState(false);

  const openLicense = isOpenLicense(film.licenseUrl || "");
  const description =
    !expanded && film.description.length > DESCRIPTION_LIMIT
      ? `${film.description.slice(0, DESCRIPTION_LIMIT)}…`
      : film.description;

  return (
    <div className="detailsPage">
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
          {film.year && (
            <span className="detailsHero__year"> ({film.year})</span>
          )}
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

      {openLicense && film.downloads.length > 0 && (
        <div className="freeDetails__cta">
          <Button
            variant="contained"
            color="success"
            size="large"
            startIcon={<DownloadIcon />}
            href={film.downloads[0].url}
            target="_blank"
            rel="noopener noreferrer"
          >
            Download {film.downloads[0].name.split(".").pop().toUpperCase()}
            {film.downloads[0].size ? ` (${film.downloads[0].size})` : ""}
          </Button>
          <Button variant="text" href="#download" sx={{ color: "#6ee7b7" }}>
            Other formats
          </Button>
        </div>
      )}

      <section className="detailsSection" id="download">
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
          . License information is provided by the uploader. Check the license
          before reusing a film commercially.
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

      <AdSlot position="inContent" />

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
