import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@kairoshi/ui"],

  images: {
    remotePatterns: [
      {
        // Cloudinary CDN — untuk cover image artikel
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
