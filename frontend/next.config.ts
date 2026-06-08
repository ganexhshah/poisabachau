import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // ── API Proxy to Laravel backend ─────────────────────────
  // Rewrites /api/* calls to the Laravel container so the
  // frontend never exposes the backend URL to browsers.
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000"}/api/:path*`,
      },
      {
        source: "/sanctum/:path*",
        destination: `${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000"}/sanctum/:path*`,
      },
    ];
  },

  // ── Allow images from Cloudflare R2 CDN ──────────────────
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "pub-05bd498c2153434eacd44053d78f4d18.r2.dev",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "cdn.ganeshshah.com",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
