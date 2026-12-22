"use client";

import React, { forwardRef, useEffect, useMemo, useState } from "react";
import DownloadForOfflineIcon from "@mui/icons-material/DownloadForOffline";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import PublicIcon from "@mui/icons-material/Public";
import {
  createTheme,
  FormControl,
  MenuItem,
  Select,
  ThemeProvider,
} from "@mui/material";
import { img_300 } from "../../config/config";
import "../../views/Details/Details.css";
import "./WhereToWatch.css";

const REGION_STORAGE_KEY = "preferredWatchRegion";
const FALLBACK_REGIONS = ["NG", "US", "GB"];

// TMDB / JustWatch offer types, in the order users care about most.
const OFFER_GROUPS = [
  { key: "flatrate", label: "Stream", hint: "Included with subscription" },
  { key: "free", label: "Free", hint: "Watch free, legally" },
  { key: "ads", label: "Free with Ads", hint: "Ad-supported" },
  { key: "rent", label: "Rent", hint: "Pay per title, download in the app" },
  {
    key: "buy",
    label: "Buy",
    hint: "Own it digitally, download to your devices",
  },
];

// Subscription services whose apps support offline downloads (on most plans).
// Rentals and purchases from the big stores are downloadable too.
const OFFLINE_SUBSCRIPTIONS =
  /netflix|prime video|disney|apple tv\+|^max$|hbo max|paramount|showmax|hulu|peacock|youtube premium|crunchyroll|starz|mubi|britbox|bet\+|curiosity/i;
const OFFLINE_STORES =
  /apple tv|amazon video|google play|youtube|microsoft|vudu|fandango/i;

const supportsDownload = (groupKey, providerName) =>
  groupKey === "flatrate"
    ? OFFLINE_SUBSCRIPTIONS.test(providerName)
    : (groupKey === "rent" || groupKey === "buy") &&
      OFFLINE_STORES.test(providerName);

const darkTheme = createTheme({
  palette: { mode: "dark", primary: { main: "#60a5fa" } },
});

const regionNames =
  typeof Intl !== "undefined" && Intl.DisplayNames
    ? new Intl.DisplayNames(["en"], { type: "region" })
    : null;

const regionLabel = (code) => {
  try {
    return regionNames?.of(code) || code;
  } catch {
    return code;
  }
};

const browserRegion = () => {
  const langs = navigator.languages?.length
    ? navigator.languages
    : [navigator.language];
  for (const lang of langs) {
    const match = /[-_]([A-Za-z]{2})$/.exec(lang || "");
    if (match) return match[1].toUpperCase();
  }
  return null;
};

const pickRegion = (available, { useBrowser = true } = {}) => {
  const candidates = useBrowser
    ? [
        localStorage.getItem(REGION_STORAGE_KEY),
        browserRegion(),
        ...FALLBACK_REGIONS,
      ]
    : FALLBACK_REGIONS;
  return candidates.find((c) => c && available.includes(c)) || available[0];
};

const WhereToWatch = forwardRef(({ results, title }, ref) => {
  const regions = useMemo(
    () =>
      Object.keys(results || {}).sort((a, b) =>
        regionLabel(a).localeCompare(regionLabel(b)),
      ),
    [results],
  );

  // The server can't see the visitor's preferences, so render a fixed default
  // first and switch to the saved/browser region after hydration.
  const [region, setRegion] = useState(() =>
    pickRegion(regions, { useBrowser: false }),
  );

  useEffect(() => {
    setRegion(pickRegion(regions));
  }, [regions]);

  if (regions.length === 0) return null;

  const regionData = results[region] || {};
  const groups = OFFER_GROUPS.map((g) => ({
    ...g,
    providers: regionData[g.key] || [],
  })).filter((g) => g.providers.length > 0);

  const handleRegionChange = (e) => {
    setRegion(e.target.value);
    localStorage.setItem(REGION_STORAGE_KEY, e.target.value);
  };

  return (
    <section className="detailsSection whereToWatch" ref={ref}>
      <div className="whereToWatch__header">
        <h2 className="detailsSection__title" style={{ margin: 0 }}>
          Where to Watch
        </h2>
        <ThemeProvider theme={darkTheme}>
          <FormControl size="small" sx={{ minWidth: 200 }}>
            <Select
              value={regions.includes(region) ? region : ""}
              onChange={handleRegionChange}
              startAdornment={
                <PublicIcon sx={{ fontSize: 18, mr: 1, color: "#93c5fd" }} />
              }
              aria-label="Choose your country"
              MenuProps={{ PaperProps: { sx: { maxHeight: 360 } } }}
            >
              {regions.map((code) => (
                <MenuItem key={code} value={code}>
                  {regionLabel(code)}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </ThemeProvider>
      </div>

      {groups.length === 0 ? (
        <p className="whereToWatch__empty">
          {title} isn't available on any service in {regionLabel(region)} right
          now. Try another country.
        </p>
      ) : (
        <div className="whereToWatch__groups">
          {groups.map((group) => (
            <div key={group.key} className="whereToWatch__group">
              <div className="whereToWatch__groupHead">
                <span className="whereToWatch__groupLabel">{group.label}</span>
                <span className="whereToWatch__groupHint">{group.hint}</span>
              </div>
              <div className="providersRow">
                {group.providers.map((p) => {
                  const downloadable = supportsDownload(
                    group.key,
                    p.provider_name,
                  );
                  return (
                    <a
                      key={p.provider_id}
                      className="providerChip providerChip--link"
                      href={regionData.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={`${group.label} ${title} on ${p.provider_name}${
                        downloadable ? " (offline downloads in the app)" : ""
                      }`}
                    >
                      <img
                        src={`${img_300}${p.logo_path}`}
                        alt=""
                        className="providerChip__logo"
                        loading="lazy"
                      />
                      <span>{p.provider_name}</span>
                      {downloadable && (
                        <span
                          className="providerChip__dl"
                          aria-label="Offline downloads"
                        >
                          <DownloadForOfflineIcon sx={{ fontSize: 15 }} />
                        </span>
                      )}
                      <OpenInNewIcon sx={{ fontSize: 14, opacity: 0.6 }} />
                    </a>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      <p className="whereToWatch__attribution">
        <DownloadForOfflineIcon
          sx={{ fontSize: 14, color: "#6ee7b7", verticalAlign: "-3px" }}
        />{" "}
        = you can download it for offline viewing in that service&apos;s app
        (depends on your plan). Availability data provided by{" "}
        <a
          href="https://www.justwatch.com"
          target="_blank"
          rel="noopener noreferrer"
        >
          JustWatch
        </a>
        .
      </p>
    </section>
  );
});

WhereToWatch.displayName = "WhereToWatch";

export default WhereToWatch;
