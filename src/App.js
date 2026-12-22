import { useEffect } from "react";
import { Container } from "@mui/material";
import { BrowserRouter, Route, Routes, useNavigate } from "react-router-dom";
import "./App.css";
import Header from "./components/header/Header";
import SimpleBottomNavigation from "./components/MainNav";
import Details from "./pages/Details/Details";
import FreeMovieDetails from "./pages/FreeMovies/FreeMovieDetails";
import FreeMovies from "./pages/FreeMovies/FreeMovies";
import Movies from "./pages/Movies/Movies";
import Person from "./pages/Person/Person";
import Search from "./pages/Search/Search";
import Series from "./pages/Series/Series";
import Trending from "./pages/Trending/Trending";
import Watchlist from "./pages/Watchlist/Watchlist";

function SearchShortcutListener() {
  const navigate = useNavigate();

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = document.activeElement?.tagName?.toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select") return;
      e.preventDefault();
      navigate("/search");
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [navigate]);

  return null;
}

function App() {
  return (
    <BrowserRouter>
      <SearchShortcutListener />
      <Header />
      <div className="app">
        <Container>
          <Routes>
            <Route path="/" element={<Trending />} />
            <Route path="/movies" element={<Movies />} />
            <Route path="/series" element={<Series />} />
            <Route path="/search" element={<Search />} />
            <Route path="/watchlist" element={<Watchlist />} />
            <Route path="/free" element={<FreeMovies />} />
            <Route path="/free/:identifier" element={<FreeMovieDetails />} />
            <Route path="/movie/:id" element={<Details mediaType="movie" />} />
            <Route path="/tv/:id" element={<Details mediaType="tv" />} />
            <Route path="/person/:id" element={<Person />} />
          </Routes>
        </Container>
      </div>
      <SimpleBottomNavigation />
    </BrowserRouter>
  );
}

export default App;
