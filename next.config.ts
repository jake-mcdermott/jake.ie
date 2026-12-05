import type { NextConfig } from "next";

// Runs as a Node server in a container on the Hetzner box (see Dockerfile).
// /trains is no longer forwarded from here: Caddy sends jake.ie/trains straight
// to the trains container, so this app never sees that traffic.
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
      // The status page's first address.
      { source: "/punctuality", destination: "/irish-rail-status", permanent: true },
    ];
  },
};

export default nextConfig;
