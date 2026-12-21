import type { EmailOtpType } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { safeNext } from "@/lib/text";

/** Our email templates pass on the whole address we gave Supabase. The page to open is the `next` inside it. */
function landing(value: string | null, type: EmailOtpType | null) {
  const next = value && URL.canParse(value) ? new URL(value).searchParams.get("next") : value;
  return safeNext(next, type === "recovery" ? "/reset-password" : undefined);
}

/** Where links in Supabase emails land. Handles both of the formats it can send. */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const code = params.get("code");
  const tokenHash = params.get("token_hash");
  const type = params.get("type") as EmailOtpType | null;
  const next = landing(params.get("next"), type);

  const supabase = await createClient();
  let ok = false;
  if (code) ok = !(await supabase.auth.exchangeCodeForSession(code)).error;
  else if (tokenHash && type) ok = !(await supabase.auth.verifyOtp({ type, token_hash: tokenHash })).error;

  redirect(ok ? next : "/login?problem=link");
}
