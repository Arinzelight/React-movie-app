"use client";

import React from "react";
import Pagination from "@mui/material/Pagination";
import { createTheme, ThemeProvider } from "@mui/material/styles";

const darkTheme = createTheme({
  palette: {
    mode: "dark",
  },
});

const BasicPagination = ({ page = 1, setPage, numOfPages = 10 }) => {
  const safeCount = Math.min(Number(numOfPages) || 1, 500);

  const handlePageChange = (_event, value) => {
    setPage(value);
    window.scroll(0, 0);
  };

  return (
    <div
      style={{
        width: "100%",
        display: "flex",
        justifyContent: "center",
        marginTop: 18,
        marginBottom: 12,
      }}
    >
      <ThemeProvider theme={darkTheme}>
        <Pagination
          page={Number(page) || 1}
          onChange={handlePageChange}
          count={safeCount}
          color="primary"
          shape="rounded"
        />
      </ThemeProvider>
    </div>
  );
};

export default BasicPagination;
