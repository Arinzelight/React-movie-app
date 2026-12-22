import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "movie_app_watchlist";
const SYNC_EVENT = "watchlist-updated";

const readWatchlist = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

export default function useWatchlist() {
  // Start empty so server and first client render match; load after mount.
  const [watchlist, setWatchlist] = useState([]);

  useEffect(() => {
    const handleSync = () => setWatchlist(readWatchlist());
    handleSync();
    window.addEventListener(SYNC_EVENT, handleSync);
    window.addEventListener("storage", handleSync);
    return () => {
      window.removeEventListener(SYNC_EVENT, handleSync);
      window.removeEventListener("storage", handleSync);
    };
  }, []);

  const persist = useCallback((next) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setWatchlist(next);
    window.dispatchEvent(new Event(SYNC_EVENT));
  }, []);

  const isInWatchlist = useCallback(
    (id, media_type) =>
      watchlist.some(
        (item) => String(item.id) === String(id) && item.media_type === media_type
      ),
    [watchlist]
  );

  const toggleWatchlist = useCallback(
    (item) => {
      const current = readWatchlist();
      const exists = current.some(
        (x) =>
          String(x.id) === String(item.id) && x.media_type === item.media_type
      );
      const next = exists
        ? current.filter(
            (x) =>
              !(
                String(x.id) === String(item.id) &&
                x.media_type === item.media_type
              )
          )
        : [{ ...item, addedAt: Date.now() }, ...current];
      persist(next);
    },
    [persist]
  );

  const clearWatchlist = useCallback(() => {
    persist([]);
  }, [persist]);

  return { watchlist, isInWatchlist, toggleWatchlist, clearWatchlist };
}
