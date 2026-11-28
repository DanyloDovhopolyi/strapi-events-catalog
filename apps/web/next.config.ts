import { fileURLToPath } from "node:url";

import type { NextConfig } from "next";

const strapi = new URL(
  process.env.NEXT_PUBLIC_STRAPI_URL ?? "http://localhost:1337",
);

const nextConfig: NextConfig = {
  output: "standalone",
  // Monorepo: trace dependencies from the repository root so the standalone bundle is complete.
  outputFileTracingRoot: fileURLToPath(new URL("../..", import.meta.url)),
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    remotePatterns: [
      {
        protocol: strapi.protocol === "https:" ? "https" : "http",
        hostname: strapi.hostname,
        ...(strapi.port ? { port: strapi.port } : {}),
        pathname: "/uploads/**",
      },
    ],
    // Strapi on localhost resolves to a private IP; allow it only in development.
    dangerouslyAllowLocalIP: process.env.NODE_ENV !== "production",
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          // Only this site and the Strapi admin (draft preview iframe) may embed pages.
          {
            key: "Content-Security-Policy",
            value: `frame-ancestors 'self' ${strapi.origin}`,
          },
        ],
      },
    ];
  },
  async redirects() {
    return [{ source: "/", destination: "/uk", permanent: false }];
  },
};

export default nextConfig;
