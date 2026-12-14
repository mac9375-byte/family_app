import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 휴대폰 등 다른 기기에서 개발 서버 접속 시 PC IP를 .env.local의 DEV_ORIGIN에 둔다 (저장소에 IP를 남기지 않기 위해)
  allowedDevOrigins: process.env.DEV_ORIGIN ? [process.env.DEV_ORIGIN] : [],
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
};

export default nextConfig;
