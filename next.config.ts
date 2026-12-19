import type { NextConfig } from "next";

// Runs as a Node server on Fly.io (app jake-ie, see fly.toml and Dockerfile).
// The train map is a separate Fly app (jake-trains); jake.ie/trains is forwarded
// to it below, so visitors only ever see jake.ie/trains.
const TRAINS_ORIGIN = "https://jake-trains.fly.dev";

const nextConfig: NextConfig = {
  // A self-contained server in .next/standalone: only the files `next start`
  // needs, so the image stays small.
  output: "standalone",
  images: {
    // Smaller, modern formats for the profile photo (and any future images).
    formats: ["image/avif", "image/webp"],
  },
  pageExtensions: ["ts", "tsx"],
  async headers() {
    return [
      // jake.ie as an AT Protocol (Bluesky, Tangled) handle: the file holds the account's DID.
      // It has no extension, so say plainly that it's text.
      {
        source: "/.well-known/atproto-did",
        headers: [{ key: "Content-Type", value: "text/plain; charset=utf-8" }],
      },
    ];
  },
  async redirects() {
    return [
      // One address for the site: www.jake.ie → jake.ie.
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.jake.ie" }],
        destination: "https://jake.ie/:path*",
        permanent: true,
      },
      // Fly's own address for the app serves the same pages; send it to jake.ie so
      // search engines only ever see one copy.
      {
        source: "/:path*",
        has: [{ type: "host", value: "jake-ie.fly.dev" }],
        destination: "https://jake.ie/:path*",
        permanent: true,
      },
      // The status page's first address.
      { source: "/punctuality", destination: "/irish-rail-status", permanent: true },
    ];
  },
  async rewrites() {
    return [
      { source: "/trains", destination: `${TRAINS_ORIGIN}/trains` },
      { source: "/trains/:path*", destination: `${TRAINS_ORIGIN}/trains/:path*` },
      // Earth Loading Screen is one self-contained HTML file in public/earth/.
      { source: "/earth", destination: "/earth/index.html" },
    ];
  },
};

export default nextConfig;
