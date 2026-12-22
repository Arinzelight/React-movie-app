"use client";

import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { Button } from "@mui/material";
import { useRouter } from "next/navigation";
import "../../views/Details/Details.css";

/** Goes back in history, or home when the page was opened directly. */
export default function BackButton({ fallback = "/", sx }) {
  const router = useRouter();

  const handleClick = () => {
    if (window.history.length > 1) router.back();
    else router.push(fallback);
  };

  return (
    <Button
      startIcon={<ArrowBackIcon />}
      onClick={handleClick}
      className="detailsBackBtn"
      sx={sx}
    >
      Back
    </Button>
  );
}
