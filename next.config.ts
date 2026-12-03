import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // cacheComponents + partialPrefetching are new in Next.js 16 and currently
  // break anonymous `vercel deploy --temporary` (missing segment rsc.func
  // mapping). Disabled for the Nuit de l'Info deploy — re-enable once the
  // Vercel CLI catches up or when a logged-in deploy is used.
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
