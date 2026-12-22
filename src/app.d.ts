import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "#lib/supabase/database.types.ts";

declare global {
  namespace App {
    interface Locals {
      /** Signed in as whoever sent the request. */
      supabase: SupabaseClient<Database>;
      /** What this request has already read, so a layout and its page share one query. */
      reads: Map<string, Promise<unknown>>;
    }
    interface PageData {
      /** The whole <title>, such as "Members · Monsoon Hack". */
      title?: string;
      description?: string;
    }
  }
}

export {};
