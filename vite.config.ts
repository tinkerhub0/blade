import adapter from "@sveltejs/adapter-cloudflare";
import { sveltekit } from "@sveltejs/kit/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [
    tailwindcss(),
    sveltekit({
      compilerOptions: {
        // Runes everywhere in this app. Libraries decide for themselves.
        runes: ({ filename }) => (filename.split(/[/\\]/).includes("node_modules") ? undefined : true),
      },
      // Reads wrangler.jsonc, and points `wrangler deploy` at what it builds.
      adapter: adapter(),
    }),
  ],
  // Supabase sends email links back to this address locally (see supabase/config.jsonc).
  server: { port: 3000, strictPort: true },
});
