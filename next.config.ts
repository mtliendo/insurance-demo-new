import type { NextConfig } from "next";

const PRIVATE_API_HEADERS = [
  { key: "Cache-Control", value: "private, no-store, no-cache, must-revalidate" },
  { key: "Vary", value: "Authorization, Cookie" },
];

const nextConfig: NextConfig = {
  async headers() {
    return [
      { source: "/api/:path*", headers: PRIVATE_API_HEADERS },
      { source: "/auth/profile", headers: PRIVATE_API_HEADERS },
    ];
  },
};

export default nextConfig;
