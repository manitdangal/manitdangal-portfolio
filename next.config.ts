import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Every route on this site is plain SSG, so the template's Cache Components /
  // Partial Prefetching opt-ins are left off.
  // Lets browser dev tools (and Lighthouse) map the minified bundles back to source.
  productionBrowserSourceMaps: true,
  images: {
    // Hobby plan: keep the number of optimizer variants small.
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 960, 1280, 1920],
    imageSizes: [96, 256, 384],
    minimumCacheTTL: 2678400,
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
