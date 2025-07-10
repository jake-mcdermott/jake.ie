import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  eslint: {
    ignoreDuringBuilds: true, // ✅ disables ESLint errors from failing the build
  },
  images: {
    domains: ['as1.ftcdn.net'], // allow external image host
  },
  typescript: {
    ignoreBuildErrors: true,
  },
};

export default nextConfig;
