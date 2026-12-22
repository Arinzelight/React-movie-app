/** TMDB /discover query params, shared by the server page and the client. */
export function discoverParams(type, { genres = "", page = 1, minRating = 0, sortBy = "popularity.desc", year = "" } = {}) {
  const params = {
    sort_by: sortBy,
    include_adult: "false",
    page: String(page),
  };
  if (type === "movie") params.include_video = "false";
  else params.include_null_first_air_dates = "false";

  if (genres) params.with_genres = genres;
  if (minRating > 0) params["vote_average.gte"] = String(minRating);
  if (minRating > 0 || sortBy === "vote_average.desc") params["vote_count.gte"] = "50";
  if (year) params[type === "movie" ? "primary_release_year" : "first_air_date_year"] = year;
  return params;
}
