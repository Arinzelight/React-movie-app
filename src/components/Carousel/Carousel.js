"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import AliceCarousel from "react-alice-carousel";
import { img_300, noPicture } from "../../config/config";
import { tmdbGet } from "../../lib/tmdbClient";
import { personPath } from "../../lib/slug";
import "./Carousel.css";

const handleDragStart = (e) => e.preventDefault();

const Gallery = ({ id, media_type, cast: providedCast }) => {
  const [credits, setCredits] = useState(providedCast || []);
  // AliceCarousel measures the window, so its markup differs between server
  // and browser. Render a plain row of links first, then the carousel.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (Array.isArray(providedCast)) {
      setCredits(providedCast);
      return;
    }

    const fetchCredits = async () => {
      try {
        const data = await tmdbGet(`/${media_type}/${id}/credits`);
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
    <Link
      key={c.cast_id || c.credit_id || c.id}
      href={personPath(c.id, c.name)}
      className="carouselItem carouselItem--clickable"
      onDragStart={handleDragStart}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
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
    </Link>
  ));

  const responsive = {
    0: { items: 3 },
    512: { items: 5 },
    1024: { items: 7 },
  };

  if (!mounted) {
    return <div className="carouselStatic">{items}</div>;
  }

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
