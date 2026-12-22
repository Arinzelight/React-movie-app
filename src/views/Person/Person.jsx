"use client";

import React, { useMemo, useState } from "react";
import { Button, Chip } from "@mui/material";
import BackButton from "../../components/BackButton/BackButton";
import SingleContent from "../../components/SingleContent/SingleContent";
import { img_500, noPicture } from "../../config/config";
import "../Details/Details.css";
import "./Person.css";

const BIO_LIMIT = 420;

/** Actor/crew profile. Data is fetched on the server (see app/person/[id]). */
const Person = ({ person, credits }) => {
  const [showFullBio, setShowFullBio] = useState(false);

  const bioText = useMemo(() => {
    if (!person?.biography) return "No biography available.";
    if (showFullBio || person.biography.length <= BIO_LIMIT) return person.biography;
    return `${person.biography.slice(0, BIO_LIMIT)}...`;
  }, [person, showFullBio]);

  return (
    <div className="personPage">
      <BackButton />

      <div className="personHeader">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={person.profile_path ? `${img_500}${person.profile_path}` : noPicture}
          alt={person.name}
          className="personHeader__photo"
        />

        <div className="personHeader__info">
          <h1 className="personHeader__name">{person.name}</h1>
          <div className="personHeader__meta">
            {person.known_for_department && (
              <Chip
                label={person.known_for_department}
                size="small"
                color="primary"
              />
            )}
            {person.birthday && <span>Born: {person.birthday}</span>}
            {person.place_of_birth && <span>• {person.place_of_birth}</span>}
          </div>

          <p className="personHeader__bio">{bioText}</p>
          {person.biography && person.biography.length > BIO_LIMIT && (
            <Button
              size="small"
              onClick={() => setShowFullBio((prev) => !prev)}
              sx={{ color: "#60a5fa", p: 0 }}
            >
              {showFullBio ? "Show Less" : "Read More"}
            </Button>
          )}
        </div>
      </div>

      {credits.length > 0 && (
        <section className="personCredits">
          <h2 className="personCredits__title">Known For</h2>
          <div className="trending">
            {credits.map((item) => (
              <SingleContent
                key={`${item.media_type}-${item.id}`}
                id={item.id}
                poster={item.poster_path}
                title={item.title || item.name}
                date={item.first_air_date || item.release_date}
                media_type={item.media_type}
                vote_average={item.vote_average}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default Person;
