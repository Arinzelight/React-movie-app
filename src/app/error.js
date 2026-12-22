"use client";

import { useEffect } from "react";
import { Alert, Button } from "@mui/material";

export default function Error({ error, reset }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div style={{ padding: "32px 0" }}>
      <Alert
        severity="error"
        action={
          <Button color="inherit" size="small" onClick={reset}>
            Retry
          </Button>
        }
      >
        Something went wrong loading this page. Please try again.
      </Alert>
    </div>
  );
}
