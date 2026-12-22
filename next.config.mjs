import path from "node:path";
import { fileURLToPath } from "node:url";

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // A package-lock.json exists in a parent folder; pin the project root.
  turbopack: { root: path.dirname(fileURLToPath(import.meta.url)) },
  // Blog posts are read from disk at runtime by dynamic pages (e.g. the
  // "From the blog" section on movie/TV pages), so ship them with the server.
  outputFileTracingIncludes: { "/**": ["./content/blog/**/*"] },
};

export default nextConfig;
