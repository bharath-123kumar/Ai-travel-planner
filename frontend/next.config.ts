import type { NextConfig } from "next";

const isProd = process.env.NODE_ENV === "production";

const nextConfig: NextConfig = {
  // Allow LAN access to HMR in development only
  ...(isProd ? {} : { allowedDevOrigins: ["10.67.206.182"] }),
};

export default nextConfig;
