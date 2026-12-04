import type { NextConfig } from "next";
import path from "node:path";
import dotenv from "dotenv";

// Read the shared .env from the repo root (one folder above backend/)
const envPath = path.resolve(process.cwd(), "../.env");
const result = dotenv.config({ path: envPath, quiet: true });
if (result.error) console.warn("Could not read env file at:", envPath);

const nextConfig: NextConfig = {};

export default nextConfig;