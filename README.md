# TV Show Room: Movie App with Next.js and Material-UI

## Overview

This is a Movie App built with Next.js (App Router), React and Material-UI, fetching movie and series data from The Movie Database (TMDb) API. The app allows users to browse and explore a wide range of movies and TV shows, providing details such as titles, descriptions, release dates, rating, and more.

![Movie App Screenshot](./public/images/trending.png)

![Movie App Screenshot](./public/images/modal2.png)

## Features

- **Browse Movies and TV Shows:** Explore a vast collection of movies and TV series.
- **Search Functionality:** Easily search for specific movies or TV shows.
- **Detailed Information:** View detailed information about each movie or TV show, including synopsis, release date, and rating.
- **Where to Watch:** Per-country streaming, rental and purchase options (data by JustWatch via TMDB).
- **Free & Legal Movies:** Stream and download public-domain and Creative Commons films from the Internet Archive. Movie pages show a "Free Download" button when a legal free copy exists.
- **Ad-ready layout:** Two-column layout with a sidebar and labelled AdSense positions.
- **SEO-ready:** Server-rendered pages, per-title metadata, JSON-LD, sitemap.xml and robots.txt.
- **Responsive Design:** The app is designed to be responsive, providing a seamless experience across different devices.

## Technologies Used

- **Next.js / React:** Server rendering and routing (App Router).
- **Material-UI:** A React UI framework that implements Google's Material Design.
- **The Movie Database (TMDb) API:** Used to fetch movie and series data.

## Setup Instructions

1. **Clone and install** (Node.js 20.9 or newer):
   ```bash
   git clone https://github.com/yourusername/movie-app.git
   cd movie-app
   npm install
   ```
2. **Configure environment variables**: copy `.env.example` to `.env.local` and fill in:
   - `TMDB_API_KEY`: your TMDB v3 API key. It is only used on the server; the browser talks to `/api/tmdb`.
   - `NEXT_PUBLIC_SITE_URL`: the public URL of the site (canonical URLs, sitemap, social cards).
   - `NEXT_PUBLIC_ADSENSE_CLIENT` (optional): your AdSense publisher id (`ca-pub-…`). Enables the AdSense script and `/ads.txt`.
   - `NEXT_PUBLIC_AD_SLOT_*` (optional): ad-unit ids for each ad position (leaderboard, in-feed, in-content, sidebar, sticky sidebar). See `.env.example`. In `npm run dev` the positions show as labelled placeholders.
3. **Run**:
   ```bash
   npm run dev     # development, http://localhost:3000
   npm run build   # production build
   npm start       # serve the production build
   ```

## Project Structure

- `src/app/`: routes (pages, blog, metadata, sitemap, robots, `/api/tmdb` proxy, legal pages)
- `content/blog/`: blog posts (Markdown)
- `src/views/`: page-level client components
- `src/components/`: shared UI components
- `src/lib/`: TMDB helpers (server and client) and SEO utilities
- `src/services/archive.js`: Internet Archive search, license and content filters

Contact email and site name live in `src/config/config.js` (`SITE`).

## Writing Blog Posts

Posts are Markdown files in `content/blog/`; the file name is the URL slug
(`content/blog/best-heist-movies.md` → `/blog/best-heist-movies`). Start from
`content/blog/how-to-write-a-post.md`, a draft template that documents every
front-matter field. Posts with `draft: true` only appear in `npm run dev`.

List the movies/shows a post covers in `titles` (e.g. `movie/550`, `tv/1396`)
to show poster cards under the article and a "From the blog" link on those
title pages.
