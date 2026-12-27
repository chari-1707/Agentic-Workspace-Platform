import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    /* config options here */
    // Clerk serves user avatars from here (shown on the workspace board cards).
    images: {
        remotePatterns: [{ protocol: "https", hostname: "img.clerk.com" }],
    },
};

export default nextConfig;
