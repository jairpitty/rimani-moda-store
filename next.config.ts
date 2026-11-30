import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Cache Components (PPR) is this version's new default, but it requires every
  // page to explicitly mark cached vs. request-time data with 'use cache' /
  // <Suspense>. For a storefront this small, the classic revalidate-based
  // model is more predictable and easier to verify without a live build, so
  // it's turned off here rather than adopted half-way.
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**.printify.com" },
      { protocol: "https", hostname: "images-api.printify.com" },
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
