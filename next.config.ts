import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Photos are resized in the browser before upload, but leave headroom
    // above lib/photos.ts's 1.5 MB ceiling so that check (with a friendly
    // message) is what rejects oversized files, not a framework 413.
    serverActions: { bodySizeLimit: "2mb" },
  },
};

export default nextConfig;
