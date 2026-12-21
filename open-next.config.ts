import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// Nothing is cached between requests (see next.config.ts), so there's no cache to set up.
export default defineCloudflareConfig();
