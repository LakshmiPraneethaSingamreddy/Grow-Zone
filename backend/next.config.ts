import type { NextConfig } from "next";
import path from "node:path";
import dotenv from "dotenv";

// Load the single .env that lives in the repo root (one level above backend/).
const envPath = path.resolve(process.cwd(), "../.env");
const result = dotenv.config({ path: envPath, quiet: true });
if (result.error) console.warn("Could not read env file at:", envPath);

// Who may call the API from a browser. "*" is fine while the API is public and
// read-only; set FRONTEND_ORIGIN (for example https://growzone.vercel.app) to lock it down.
const allowedOrigin = process.env.FRONTEND_ORIGIN || "*";

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        source: "/api/:path*",
        headers: [
          { key: "Access-Control-Allow-Origin", value: allowedOrigin },
          { key: "Access-Control-Allow-Methods", value: "GET, DELETE, OPTIONS" },
          { key: "Access-Control-Allow-Headers", value: "Content-Type" },
        ],
      },
    ];
  },
};

export default nextConfig;
