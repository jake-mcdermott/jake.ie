import type { NextConfig } from "next";

// Runs as a Node server on Fly.io (app jake-ie, see fly.toml and Dockerfile).
// The train map is a separate Fly app (jake-trains); jake.ie/trains is forwarded
// to it below, so visitors only ever see jake.ie/trains.
const TRAINS_ORIGIN = "https://jake-trains.fly.dev";

const nextConfig: NextConfig = {
  // A self-contained server in .next/standalone: only the files `next start`
  // needs, so the image stays small.
  output: "standalone",
  pageExtensions: ["ts", "tsx"],
  async headers() {
    return [
      // jake.ie as an AT Protocol (Bluesky, Tangled) handle: the file holds the account's DID.
      // It has no extension, so say plainly that it's text.
      // The retiring worker for www.jake.ie (see redirects): allowed the old worker's
      // scope (/trains) so it can replace it, and never cached, so browsers pick it up.
      {
        source: "/trains/sw.js",
        has: [{ type: "host", value: "www.jake.ie" }],
        headers: [
          { key: "Service-Worker-Allowed", value: "/trains" },
          { key: "Cache-Control", value: "no-cache" },
        ],
      },
      {
        source: "/.well-known/atproto-did",
        headers: [{ key: "Content-Type", value: "text/plain; charset=utf-8" }],
      },
    ];
  },
  async redirects() {
    return [
      // One address for the site: www.jake.ie → jake.ie. Except the train map's service
      // worker script: browsers that installed the map on www.jake.ie (before this
      // redirect) keep showing their saved copy, and never update a worker whose script
      // redirects. That one address gets a worker that removes itself instead (below).
      {
        source: "/:path((?!trains/sw\\.js$).*)",
        has: [{ type: "host", value: "www.jake.ie" }],
        destination: "https://jake.ie/:path",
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
    return {
      beforeFiles: [
        // On www.jake.ie the map's service worker is one that removes itself (see redirects).
        { source: "/trains/sw.js", has: [{ type: "host", value: "www.jake.ie" }], destination: "/retired-trains-sw.js" },
      ],
      afterFiles: [
        { source: "/trains", destination: `${TRAINS_ORIGIN}/trains` },
        { source: "/trains/:path*", destination: `${TRAINS_ORIGIN}/trains/:path*` },
      ],
      fallback: [],
    };
  },
};

export default nextConfig;
