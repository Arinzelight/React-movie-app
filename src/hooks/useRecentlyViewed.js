import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "movie_app_recently_viewed";
const SYNC_EVENT = "recently-viewed-updated";
const MAX_ITEMS = 10;

const readHistory = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

export default function useRecentlyViewed() {
  // Start empty so server and first client render match; load after mount.
  const [history, setHistory] = useState([]);

  useEffect(() => {
    const handleSync = () => setHistory(readHistory());
    handleSync();
    window.addEventListener(SYNC_EVENT, handleSync);
    return () => window.removeEventListener(SYNC_EVENT, handleSync);
  }, []);

  const addRecentlyViewed = useCallback((item) => {
    if (!item?.id || !item?.media_type) return;
    const current = readHistory();
    const filtered = current.filter(
      (x) =>
        !(String(x.id) === String(item.id) && x.media_type === item.media_type)
    );
    const next = [{ ...item, viewedAt: Date.now() }, ...filtered].slice(
      0,
      MAX_ITEMS
    );
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setHistory(next);
    window.dispatchEvent(new Event(SYNC_EVENT));
  }, []);

  const clearRecentlyViewed = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setHistory([]);
    window.dispatchEvent(new Event(SYNC_EVENT));
  }, []);

  return { history, addRecentlyViewed, clearRecentlyViewed };
}
