import type { NextConfig } from "next";
// @ts-expect-error - next-pwa does not have built-in type definitions
import withPWAInit from "next-pwa";

const withPWA = withPWAInit({
  dest: "public",
  disable: process.env.NODE_ENV === "development",
  register: true,
  skipWaiting: true,
});

const isGithubActions = process.env.GITHUB_ACTIONS === "true";

const nextConfig: NextConfig = {
  ...(isGithubActions
    ? {
        output: "export",
        basePath: "/Velo",
      }
    : {}),
  images: {
    unoptimized: true,
  },
};

export default withPWA(nextConfig);

