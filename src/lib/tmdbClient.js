import axios from "axios";

/**
 * Browser-side TMDB request, routed through /api/tmdb so the API key stays on
 * the server. `path` is the TMDB v3 path, e.g. "/discover/movie".
 */
export async function tmdbGet(path, params = {}, { signal } = {}) {
  const { data } = await axios.get(`/api/tmdb${path}`, { params, signal });
  return data;
}
