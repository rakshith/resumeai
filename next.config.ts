import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // pdf-parse (the local fallback when Mistral OCR is unavailable) loads its PDF engine with a
  // dynamic require, so keep it out of the server bundle.
  serverExternalPackages: ["pdf-parse"],
  experimental: {
    // Resume uploads go through a server action; the default 1 MB is too small for scans.
    // 5 MB files plus form overhead, under Amplify's 6 MB request limit.
    serverActions: { bodySizeLimit: "5.5mb" },
  },
  // Amplify sets these for `aws amplifygen3 local run` and every deployment. Both are safe in
  // browser code: the publishable key only grants what each table's row level security allows.
  env: {
    AMPLIFY_BACKEND_URL: process.env.AMPLIFY_BACKEND_URL ?? "",
    AMPLIFY_BACKEND_PUBLISHABLE_KEY: process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY ?? "",
  },
};

export default nextConfig;
