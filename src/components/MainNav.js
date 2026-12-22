import React from "react";
import BottomNavigation from "@mui/material/BottomNavigation";
import BottomNavigationAction from "@mui/material/BottomNavigationAction";
import Badge from "@mui/material/Badge";
import BookmarkIcon from "@mui/icons-material/Bookmark";
import MovieIcon from "@mui/icons-material/Movie";
import CardGiftcardIcon from "@mui/icons-material/CardGiftcard";
import SearchIcon from "@mui/icons-material/Search";
import TvIcon from "@mui/icons-material/Tv";
import WhatshotIcon from "@mui/icons-material/Whatshot";
import { styled } from "@mui/material/styles";
import { useLocation, useNavigate } from "react-router-dom";
import useWatchlist from "../hooks/useWatchlist";

const StyledBottomNavigation = styled(BottomNavigation)({
  width: "100%",
  position: "fixed",
  bottom: 0,
  left: 0,
  backgroundColor: "rgb(20, 22, 36)",
  borderTop: "1px solid rgba(255, 255, 255, 0.08)",
  zIndex: 100,
  "& .MuiBottomNavigationAction-root": {
    minWidth: 0,
    flex: 1,
    padding: "6px 4px",
  },
  "& .MuiBottomNavigationAction-label": {
    fontSize: "0.7rem",
    whiteSpace: "nowrap",
  },
  "& .MuiBottomNavigationAction-label.Mui-selected": {
    fontSize: "0.72rem",
  },
  "@media (min-width: 1001px)": {
    display: "none",
  },
});

const ROUTES = ["/", "/movies", "/series", "/free", "/search", "/watchlist"];

export default function SimpleBottomNavigation() {
  const navigate = useNavigate();
  const location = useLocation();
  const { watchlist } = useWatchlist();

  const currentIndex = location.pathname.startsWith("/free/")
    ? ROUTES.indexOf("/free")
    : ROUTES.indexOf(location.pathname);

  return (
    <StyledBottomNavigation
      value={currentIndex === -1 ? false : currentIndex}
      onChange={(_event, newValue) => {
        if (ROUTES[newValue]) {
          navigate(ROUTES[newValue]);
        }
      }}
      showLabels
    >
      <BottomNavigationAction
        style={{ color: currentIndex === 0 ? "#60a5fa" : "#fff", fontWeight: "bold" }}
        label="Trending"
        icon={<WhatshotIcon />}
      />
      <BottomNavigationAction
        style={{ color: currentIndex === 1 ? "#60a5fa" : "#fff", fontWeight: "bold" }}
        label="Movies"
        icon={<MovieIcon />}
      />
      <BottomNavigationAction
        style={{ color: currentIndex === 2 ? "#60a5fa" : "#fff", fontWeight: "bold" }}
        label="TV Series"
        icon={<TvIcon />}
      />
      <BottomNavigationAction
        style={{ color: currentIndex === 3 ? "#60a5fa" : "#fff", fontWeight: "bold" }}
        label="Free"
        icon={<CardGiftcardIcon />}
      />
      <BottomNavigationAction
        style={{ color: currentIndex === 4 ? "#60a5fa" : "#fff", fontWeight: "bold" }}
        label="Search"
        icon={<SearchIcon />}
      />
      <BottomNavigationAction
        style={{ color: currentIndex === 5 ? "#60a5fa" : "#fff", fontWeight: "bold" }}
        label="Watchlist"
        icon={
          <Badge badgeContent={watchlist.length} color="primary" max={99}>
            <BookmarkIcon />
          </Badge>
        }
      />
    </StyledBottomNavigation>
  );
}
