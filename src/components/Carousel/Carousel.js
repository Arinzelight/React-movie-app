import axios from "axios";
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AliceCarousel from "react-alice-carousel";
import "react-alice-carousel/lib/alice-carousel.css";
import { img_300, noPicture } from "../../config/config";
import "./Carousel.css";

const handleDragStart = (e) => e.preventDefault();

const Gallery = ({ id, media_type, cast: providedCast }) => {
  const navigate = useNavigate();
  const [credits, setCredits] = useState(providedCast || []);

  useEffect(() => {
    if (Array.isArray(providedCast)) {
      setCredits(providedCast);
      return;
    }

    const fetchCredits = async () => {
      try {
        const { data } = await axios.get(
          `https://api.themoviedb.org/3/${media_type}/${id}/credits?api_key=${process.env.REACT_APP_API_KEY}&language=en-US`
        );
        setCredits(data.cast || []);
      } catch (error) {
        console.error(error);
      }
    };

    if (id && media_type) {
      fetchCredits();
    }
  }, [id, media_type, providedCast]);

  if (!credits.length) {
    return null;
  }

  const items = credits.slice(0, 20).map((c) => (
    <div
      key={c.cast_id || c.credit_id || c.id}
      className="carouselItem carouselItem--clickable"
      onClick={() => navigate(`/person/${c.id}`)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          navigate(`/person/${c.id}`);
        }
      }}
    >
      <img
        src={c.profile_path ? `${img_300}/${c.profile_path}` : noPicture}
        alt={c?.name}
        onDragStart={handleDragStart}
        className="carouselItem__img"
        loading="lazy"
      />
      <b className="carouselItem__txt">{c?.name}</b>
      {c?.character && (
        <span className="carouselItem__role">{c.character}</span>
      )}
    </div>
  ));

  const responsive = {
    0: { items: 3 },
    512: { items: 5 },
    1024: { items: 7 },
  };

  return (
    <AliceCarousel
      mouseTracking
      infinite={credits.length > 7}
      disableDotsControls
      disableButtonsControls
      responsive={responsive}
      items={items}
      autoPlay={credits.length > 7}
      autoPlayInterval={3000}
    />
  );
};

export default Gallery;
