import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The path in a customer's SMS is a private credential.
  logging: { incomingRequests: { ignore: [/^\/r\//] } },
  // Booking dialogs can open from any page, including the home page.
  async headers() {
    return [{
      source: "/:path*",
      headers: [
        { key: "Content-Security-Policy", value: "frame-ancestors 'self'; base-uri 'self'; object-src 'none'" },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      ],
    }, {
      source: "/r/:code",
      headers: [{ key: "Referrer-Policy", value: "no-referrer" }],
    }];
  },
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    qualities: [75, 90], // 90: zdjęcie w hero iteracja3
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
