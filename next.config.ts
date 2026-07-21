import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Keep Turbopack inside this project. Parent lockfiles are outside the
  // workspace sandbox and should not become part of the application root.
  turbopack: {
    root: process.cwd()
  }
};

export default nextConfig;
