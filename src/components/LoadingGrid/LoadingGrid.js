"use client";

import React from "react";
import Skeleton from "@mui/material/Skeleton";
import "./LoadingGrid.css";

const LoadingGrid = ({ count = 12 }) => {
  return (
    <div className="trending">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="loadingCard">
          <Skeleton
            variant="rectangular"
            height={280}
            sx={{ bgcolor: "rgba(255,255,255,0.08)", borderRadius: "10px" }}
          />
          <Skeleton
            variant="text"
            width="80%"
            sx={{ bgcolor: "rgba(255,255,255,0.1)", mt: 1 }}
          />
          <Skeleton
            variant="text"
            width="50%"
            sx={{ bgcolor: "rgba(255,255,255,0.07)" }}
          />
        </div>
      ))}
    </div>
  );
};

export default LoadingGrid;
