/** Stops a deploy that would point the live site at the database on this computer. */
import { loadEnv } from "vite";

// The same files, in the same order, that `vite build` reads.
const url = loadEnv("production", process.cwd(), "").PUBLIC_SUPABASE_URL ?? "";
if (!url.startsWith("https://") || url.includes("your-project")) {
  console.error(`Not deploying: PUBLIC_SUPABASE_URL is "${url}".`);
  console.error("Put your hosted project's URL and publishable key in .env.production.local first.");
  process.exit(1);
}
console.log(`Deploying against ${url}`);
