"use client";

import React, { useMemo, useState } from "react";
import BookmarkBorderIcon from "@mui/icons-material/BookmarkBorder";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import { Button, createTheme, Tab, Tabs, ThemeProvider } from "@mui/material";
import SingleContent from "../../components/SingleContent/SingleContent";
import useWatchlist from "../../hooks/useWatchlist";

const darkTheme = createTheme({
  palette: {
    mode: "dark",
    primary: { main: "#60a5fa" },
  },
});

const Watchlist = () => {
  const { watchlist, clearWatchlist } = useWatchlist();
  const [tab, setTab] = useState(0);

  const filtered = useMemo(() => {
    if (tab === 1) return watchlist.filter((item) => item.media_type === "movie");
    if (tab === 2) return watchlist.filter((item) => item.media_type === "tv");
    return watchlist;
  }, [watchlist, tab]);

  return (
    <div>
      <span className="pageTitle">My Watchlist</span>

      <ThemeProvider theme={darkTheme}>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 12,
            margin: "12px 0 18px",
          }}
        >
          <Tabs
            value={tab}
            onChange={(_e, val) => setTab(val)}
            textColor="primary"
            indicatorColor="primary"
          >
            <Tab label={`All (${watchlist.length})`} />
            <Tab
              label={`Movies (${
                watchlist.filter((i) => i.media_type === "movie").length
              })`}
            />
            <Tab
              label={`TV Series (${
                watchlist.filter((i) => i.media_type === "tv").length
              })`}
            />
          </Tabs>

          {watchlist.length > 0 && (
            <Button
              size="small"
              color="error"
              startIcon={<DeleteOutlineIcon />}
              onClick={clearWatchlist}
            >
              Clear All
            </Button>
          )}
        </div>
      </ThemeProvider>

      {filtered.length === 0 ? (
        <div
          style={{
            textAlign: "center",
            padding: "56px 16px",
            color: "#94a3b8",
          }}
        >
          <BookmarkBorderIcon sx={{ fontSize: 48, mb: 1, opacity: 0.6 }} />
          <p style={{ margin: 0, fontSize: 16 }}>
            Your watchlist is empty. Click the bookmark icon on any movie or
            series to save it here.
          </p>
        </div>
      ) : (
        <div className="trending">
          {filtered.map((item) => (
            <SingleContent
              key={`${item.media_type}-${item.id}`}
              id={item.id}
              poster={item.poster}
              title={item.title}
              date={item.date}
              media_type={item.media_type}
              vote_average={item.vote_average}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default Watchlist;
