import type { NextConfig } from "next";

// The train tracker (jake.ie/trains) runs as its own app on Fly.io (jake-trains); Vercel
// forwards /trains to it so visitors stay on jake.ie.
const TRAINS_ORIGIN = process.env.TRAINS_ORIGIN ?? "https://jake-trains.fly.dev";

const nextConfig: NextConfig = {
  experimental: {
    viewTransition: true,
  },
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
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/trains", destination: `${TRAINS_ORIGIN}/trains/` },
        { source: "/trains/:path*", destination: `${TRAINS_ORIGIN}/trains/:path*` },
      ],
    };
  },
};

export default nextConfig;
