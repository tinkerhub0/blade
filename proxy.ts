import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/** Cloudflare answers plain http too, and nobody should type a password into that. */
function httpsUrl(request: NextRequest) {
  const scheme = request.headers.get("x-forwarded-proto") ?? request.nextUrl.protocol;
  const local = ["localhost", "127.0.0.1"].includes(request.nextUrl.hostname);
  if (process.env.NODE_ENV !== "production" || local || !/^http:?$/.test(scheme)) return null;
  const url = new URL(request.url);
  url.protocol = "https:";
  return url;
}

/** Keeps the Supabase session cookie fresh. Pages and the database decide who can see what. */
export async function proxy(request: NextRequest) {
  const secure = httpsUrl(request);
  if (secure) return NextResponse.redirect(secure, 308);

  // The demo has no accounts and no database, so it never talks to Supabase.
  if (/^\/demo(\/|$)/.test(request.nextUrl.pathname)) return NextResponse.next();

  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(cookiesToSet, headers) {
          for (const { name, value } of cookiesToSet) request.cookies.set(name, value);
          response = NextResponse.next({ request });
          for (const { name, value, options } of cookiesToSet) response.cookies.set(name, value, options);
          for (const [key, value] of Object.entries(headers)) response.headers.set(key, value);
        },
      },
    },
  );
  await supabase.auth.getClaims();

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.svg|.*\\.(?:png|jpg|svg|webp)$).*)"],
};
