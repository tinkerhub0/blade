/**
 * Builds Blade against the hosted database and publishes it to Cloudflare. It refuses to publish a
 * build that points at the database on this computer.
 *
 * The hosted values are handed to the build here because a plain `vite build` uses .env.local when
 * there is one: the Cloudflare adapter copies .env.local into the environment, and Vite lets the
 * environment win over .env.production.local. The adapter leaves alone anything already set.
 *
 * Anything after `npm run deploy --` goes to `wrangler deploy`, such as --dry-run.
 */
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { loadEnv } from "vite";

const root = process.cwd();
const stop = (...lines) => {
  for (const line of lines) console.error(line);
  process.exit(1);
};

const hosted = loadEnv("production", root, "");
const url = hosted.PUBLIC_SUPABASE_URL ?? "";
const key = hosted.PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";
if (!url.startsWith("https://") || url.includes("your-project") || !key || key.endsWith("...")) {
  stop(
    `Not deploying: PUBLIC_SUPABASE_URL is "${url}".`,
    "Put your hosted project's URL and publishable key in .env.production.local first.",
  );
}
console.log(`Deploying against ${url}`);

const run = (bin, args) =>
  execFileSync(process.execPath, [join(root, "node_modules", bin), ...args], {
    stdio: "inherit",
    env: { ...process.env, PUBLIC_SUPABASE_URL: url, PUBLIC_SUPABASE_PUBLISHABLE_KEY: key },
  });

run("vite/bin/vite.js", ["build"]);

// Check what is about to be published. .dev.vars is only for running it on this computer.
const local = loadEnv("development", root, "").PUBLIC_SUPABASE_URL;
const files = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return files(path);
    return entry.name === ".dev.vars" ? [] : [path];
  });
const built = files(join(root, ".svelte-kit", "cloudflare")).map((path) => readFileSync(path, "utf8"));
if (local && local !== url && built.some((text) => text.includes(local))) {
  stop(`Not deploying: the build points at ${local}. Nothing was published.`);
}
if (!built.some((text) => text.includes(url))) {
  stop(`Not deploying: ${url} isn't in the build. Nothing was published.`);
}

run("wrangler/bin/wrangler.js", ["deploy", ...process.argv.slice(2)]);
