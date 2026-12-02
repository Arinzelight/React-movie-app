import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { Alert, Button, Chip, Skeleton } from "@mui/material";
import SingleContent from "../../components/SingleContent/SingleContent";
import { img_500, noPicture } from "../../config/config";
import "./Person.css";

const Person = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [person, setPerson] = useState(null);
  const [credits, setCredits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showFullBio, setShowFullBio] = useState(false);

  const apiKey = process.env.REACT_APP_API_KEY;

  const fetchPerson = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [personRes, creditsRes] = await Promise.all([
        axios.get(
          `https://api.themoviedb.org/3/person/${id}?api_key=${apiKey}&language=en-US`
        ),
        axios.get(
          `https://api.themoviedb.org/3/person/${id}/combined_credits?api_key=${apiKey}&language=en-US`
        ),
      ]);
      setPerson(personRes.data);
      const castList = creditsRes.data.cast || [];
      const uniqueMap = new Map();
      castList.forEach((item) => {
        if (item.media_type === "movie" || item.media_type === "tv") {
          const key = `${item.media_type}-${item.id}`;
          if (!uniqueMap.has(key)) {
            uniqueMap.set(key, item);
          }
        }
      });
      const sorted = Array.from(uniqueMap.values()).sort(
        (a, b) => (b.popularity || 0) - (a.popularity || 0)
      );
      setCredits(sorted.slice(0, 24));
    } catch (err) {
      console.error(err);
      setError("Failed to load actor profile.");
    } finally {
      setLoading(false);
    }
  }, [apiKey, id]);

  useEffect(() => {
    window.scrollTo(0, 0);
    setShowFullBio(false);
    fetchPerson();
  }, [fetchPerson]);

  const bioText = useMemo(() => {
    if (!person?.biography) return "No biography available.";
    if (showFullBio || person.biography.length <= 420) return person.biography;
    return `${person.biography.slice(0, 420)}...`;
  }, [person, showFullBio]);

  if (loading) {
    return (
      <div className="personPage">
        <Skeleton
          variant="rectangular"
          height={260}
          sx={{ bgcolor: "rgba(255,255,255,0.08)", borderRadius: "16px", mb: 3 }}
        />
      </div>
    );
  }

  if (error || !person) {
    return (
      <div className="personPage">
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate(-1)}
          sx={{ color: "#cbd5e1", mb: 2 }}
        >
          Back
        </Button>
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={fetchPerson}>
              Retry
            </Button>
          }
        >
          {error || "Person not found."}
        </Alert>
      </div>
    );
  }

  return (
    <div className="personPage">
      <Button
        startIcon={<ArrowBackIcon />}
        onClick={() => navigate(-1)}
        sx={{ color: "#cbd5e1", mb: 2 }}
      >
        Back
      </Button>

      <div className="personHeader">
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
          {person.biography && person.biography.length > 420 && (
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
