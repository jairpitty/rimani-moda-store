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
      // Printify serves some custom-uploaded product designs (not stock mockups)
      // from its CloudFront asset storage instead of *.printify.com — without
      // this, those specific product images 400 out of Next's image optimizer
      // and show as broken (e.g. the "After Dark" tee, Fuego yoga shorts, the
      // Panama raglan).
      { protocol: "https", hostname: "d123s6f1z9g2wk.cloudfront.net" },
    ],
  },
  // Old Printify Pop-Up Store addresses that Google still lists. They now 404;
  // send visitors to the closest page in the new store.
  async redirects() {
    return [
      { source: "/products", destination: "/collections/new-arrivals", permanent: true },
      { source: "/product/:id(\\d+)", destination: "/collections/new-arrivals", permanent: true },
      { source: "/category/mens-clothing", destination: "/collections/men", permanent: true },
      { source: "/category/womens-clothing", destination: "/collections/women", permanent: true },
      { source: "/category/kids-clothing", destination: "/", permanent: true },
      { source: "/collection/personalized", destination: "/", permanent: true },
    ];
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
