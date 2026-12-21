import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export", // static site written to ./out for Cloudflare Pages
  trailingSlash: true,
  images: { unoptimized: true }, // images are pre-optimised WebP; no image server needed
};

export default nextConfig;
