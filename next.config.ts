import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Every page is someone's live money, so nothing is cached between requests.
  cacheComponents: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          // Browsers ignore this on http, so it only takes effect on the live site.
          { key: "Strict-Transport-Security", value: "max-age=31536000" },
          // Invite links carry their token in the URL, so never send it to other sites.
          { key: "Referrer-Policy", value: "same-origin" },
        ],
      },
    ];
  },
};

export default nextConfig;
