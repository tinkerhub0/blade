import { createServerClient } from "@supabase/ssr";
import type { RequestEvent } from "@sveltejs/kit";
import type { Handle } from "@sveltejs/kit/hooks";
import { dev } from "$app/env";
import { PUBLIC_SUPABASE_PUBLISHABLE_KEY, PUBLIC_SUPABASE_URL } from "$app/env/public";
import type { Database } from "#lib/supabase/database.types.ts";

const security = {
  "X-Frame-Options": "DENY",
  "X-Content-Type-Options": "nosniff",
  // Browsers ignore this on http, so it only takes effect on the live site.
  "Strict-Transport-Security": "max-age=31536000",
  // Invite links carry their token in the URL, so never send it to other sites.
  "Referrer-Policy": "same-origin",
};

/** Cloudflare answers plain http too, and nobody should type a password into that. */
function httpsUrl({ request, url }: RequestEvent) {
  const scheme = request.headers.get("x-forwarded-proto") ?? url.protocol;
  const local = ["localhost", "127.0.0.1"].includes(url.hostname);
  if (dev || local || !/^http:?$/.test(scheme)) return null;
  const secure = new URL(url);
  secure.protocol = "https:";
  return secure;
}

/** Keeps the Supabase session cookie fresh. Pages and the database decide who can see what. */
export const handle: Handle = async ({ event, resolve }) => {
  const secure = httpsUrl(event);
  if (secure) return new Response(null, { status: 308, headers: { Location: secure.href, ...security } });

  /** Supabase asks for these whenever it sets a cookie, so no cache keeps someone's session. */
  const noStore: Record<string, string> = {};
  event.locals.reads = new Map();
  event.locals.supabase = createServerClient<Database>(PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_PUBLISHABLE_KEY, {
    cookies: {
      getAll: () => event.cookies.getAll(),
      setAll(cookies, headers) {
        for (const { name, value, options } of cookies) event.cookies.set(name, value, { ...options, path: "/" });
        Object.assign(noStore, headers);
      },
    },
  });

  // The demo has no accounts and no database, so it never talks to Supabase.
  if (!/^\/demo(\/|$)/.test(event.url.pathname)) await event.locals.supabase.auth.getClaims();

  const response = await resolve(event);
  for (const [name, value] of Object.entries({ ...security, ...noStore })) response.headers.set(name, value);
  return response;
};
