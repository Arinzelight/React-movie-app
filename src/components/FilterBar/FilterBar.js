"use client";

import React from "react";
import StarIcon from "@mui/icons-material/Star";
import {
  Button,
  Chip,
  createTheme,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  ThemeProvider,
} from "@mui/material";
import "./FilterBar.css";

const darkTheme = createTheme({
  palette: {
    mode: "dark",
    primary: { main: "#60a5fa" },
  },
});

const RATING_OPTIONS = [
  { label: "All Ratings", value: 0 },
  { label: "6+", value: 6 },
  { label: "7+", value: 7 },
  { label: "8+", value: 8 },
  { label: "9+", value: 9 },
];

const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: 45 }, (_, i) => CURRENT_YEAR - i);

const FilterBar = ({
  type = "movie",
  minRating,
  setMinRating,
  sortBy,
  setSortBy,
  year,
  setYear,
  setPage,
  onReset,
}) => {
  const releaseSortValue =
    type === "tv" ? "first_air_date.desc" : "primary_release_date.desc";

  const hasActiveFilters =
    minRating > 0 || sortBy !== "popularity.desc" || year !== "";

  return (
    <ThemeProvider theme={darkTheme}>
      <div className="filterBar">
        <div className="filterBar__ratings">
          {RATING_OPTIONS.map((opt) => (
            <Chip
              key={opt.value}
              icon={
                opt.value > 0 ? <StarIcon sx={{ fontSize: 15 }} /> : undefined
              }
              label={opt.label}
              clickable
              size="small"
              color={minRating === opt.value ? "primary" : "default"}
              variant={minRating === opt.value ? "filled" : "outlined"}
              onClick={() => {
                setMinRating(opt.value);
                setPage(1);
              }}
            />
          ))}
        </div>

        <div className="filterBar__controls">
          <FormControl size="small" sx={{ minWidth: 165 }}>
            <InputLabel id="filter-sort-label">Sort By</InputLabel>
            <Select
              labelId="filter-sort-label"
              value={sortBy}
              label="Sort By"
              onChange={(e) => {
                setSortBy(e.target.value);
                setPage(1);
              }}
            >
              <MenuItem value="popularity.desc">Most Popular</MenuItem>
              <MenuItem value="vote_average.desc">Top Rated</MenuItem>
              <MenuItem value={releaseSortValue}>Newest Releases</MenuItem>
              <MenuItem value="vote_count.desc">Most Voted</MenuItem>
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel id="filter-year-label">Year</InputLabel>
            <Select
              labelId="filter-year-label"
              value={year}
              label="Year"
              onChange={(e) => {
                setYear(e.target.value);
                setPage(1);
              }}
            >
              <MenuItem value="">All Years</MenuItem>
              {YEARS.map((y) => (
                <MenuItem key={y} value={String(y)}>
                  {y}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {hasActiveFilters && (
            <Button size="small" onClick={onReset} sx={{ color: "#93c5fd" }}>
              Reset
            </Button>
          )}
        </div>
      </div>
    </ThemeProvider>
  );
};

export default FilterBar;
