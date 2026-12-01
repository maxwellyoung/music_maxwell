import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Run `build` or `dev` with `SKIP_ENV_VALIDATION` to skip env validation. This is especially useful
 * for Docker builds.
 */

/** @type {import('next').NextConfig} */
const nextConfig = {
  outputFileTracingRoot: dirname(fileURLToPath(import.meta.url)),
  images: {
    // AVIF first: smaller than WebP for the cover art.
    formats: ["image/avif", "image/webp"],
    // Optimized images are cached for 31 days instead of the 4-hour default.
    // A replaced image needs a new filename to show sooner.
    minimumCacheTTL: 2678400,
    qualities: [75, 85, 90],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "hebbkx1anhila5yf.public.blob.vercel-storage.com",
      },
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
      },
      {
        protocol: "https",
        hostname: "img.youtube.com",
      },
      {
        protocol: "https",
        hostname: "dev.maxwellyoung.info",
      },
    ],
  },
  async redirects() {
    // Campaign rooms retired 2026-08-20: one release-page system, the ledger.
    return [
      { source: "/1kiss", destination: "/r/1kiss", permanent: true },
      {
        source: "/sneakin",
        destination: "/r/sneakin-drinks-into-bars",
        permanent: true,
      },
      { source: "/turn-it-up", destination: "/r/turn-it-up", permanent: true },
      { source: "/flying", destination: "/r/flying", permanent: true },
      { source: "/wintour", destination: "/r/wintour", permanent: true },
      // The standalone cover gallery retired 2026-11-13: the archive and
      // release sheets already show every sleeve.
      { source: "/artwork", destination: "/", permanent: true },
      {
        source: "/artwork/sneakin-drinks",
        destination: "/r/sneakin-drinks-into-bars",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
      {
        source: "/api/:path*",
        headers: [
          { key: "Access-Control-Allow-Credentials", value: "true" },
          {
            key: "Access-Control-Allow-Origin",
            value: process.env.NEXTAUTH_URL ?? "https://www.maxwellyoung.info",
          },
          {
            key: "Access-Control-Allow-Methods",
            value: "GET,DELETE,PATCH,POST,PUT",
          },
          {
            key: "Access-Control-Allow-Headers",
            value:
              "X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version",
          },
        ],
      },
    ];
  },
  experimental: {
    // Styles ship inside the HTML, so first paint needs one round trip
    // instead of two. The whole stylesheet is small (Tailwind).
    inlineCss: true,
    serverActions: {
      bodySizeLimit: "2mb",
    },
  },
  // Next 16 builds with Turbopack; the old webpack crypto fallback is obsolete.
  turbopack: {},
};

// Always validate environment variables during build
if (!process.env.SKIP_ENV_VALIDATION) {
  await import("./src/env.js");
}

export default nextConfig;
