/** Stops a deploy that would point the live site at the database on this computer. */
import nextEnv from "@next/env";

nextEnv.loadEnvConfig(process.cwd());
const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
if (!url.startsWith("https://") || url.includes("your-project")) {
  console.error(`Not deploying: NEXT_PUBLIC_SUPABASE_URL is "${url}".`);
  console.error("Put your hosted project's URL and publishable key in .env.production.local first.");
  process.exit(1);
}
console.log(`Deploying against ${url}`);
