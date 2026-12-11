import path from "path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // This folder is the project root: a stray lockfile higher up (in the user folder) would
  // otherwise make Next guess a parent folder and trace the wrong files
  outputFileTracingRoot: path.join(__dirname),
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
    ],
  },
};

export default nextConfig;
