import { isAuthSessionMissingError, type AuthError } from "@supabase/supabase-js";
import { redirect, type RequestEvent } from "@sveltejs/kit";
import { safeNext, withNext } from "#lib/text.ts";
import { answer, field, refuse } from "./forms.ts";

const messages: Record<string, string> = {
  invalid_credentials: "That email and password don't match. New here? Create an account instead.",
  email_not_confirmed: "Confirm your email first. The link is in your inbox.",
  user_already_exists: "That email already has an account. Sign in instead.",
  email_exists: "That email already has an account. Sign in instead.",
  weak_password: "Pick a stronger password, at least 8 characters.",
  same_password: "That's already your password. Pick a new one.",
  email_address_invalid: "That email address doesn't look right.",
  validation_failed: "That email address doesn't look right.",
  email_address_not_authorized: "We can't email that address yet, so we can't send you a link.",
  over_email_send_rate_limit: "We've sent a few emails already. Wait a minute, then try again.",
  over_request_rate_limit: "Too many tries. Wait a minute, then try again.",
};

function explainAuth(error: AuthError) {
  const known = messages[error.code ?? ""];
  if (!known) console.error("Auth error", error);
  return known ?? "Something went wrong on our side. Try again.";
}

/** Supabase stops at 72 bytes, and reports it with the same code as a bad email address. */
function passwordProblem(password: string) {
  if (password.length < 8) return "Use at least 8 characters for your password.";
  if (new TextEncoder().encode(password).length > 72) return "That password is too long. Keep it under 72 characters.";
}

export async function enter({ request, locals, url }: RequestEvent) {
  const data = await request.formData();
  const email = field(data, "email");
  const password = String(data.get("password") ?? "");
  const next = safeNext(data.get("next"));
  if (!email) return refuse(data, "Enter your email.");
  if (!password) return refuse(data, "Enter your password.");

  if (data.get("intent") === "create") {
    const problem = passwordProblem(password);
    if (problem) return refuse(data, problem);
    const welcome = /^\/payment-details(\?|$)/.test(next) ? next : withNext("/payment-details", next);
    const { data: created, error } = await locals.supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: `${url.origin}/auth/confirm?next=${encodeURIComponent(welcome)}` },
    });
    if (error) return refuse(data, explainAuth(error));
    if (!created.session) {
      return answer(data, {
        notice: "Check your email for a link to finish. If you already have an account, sign in instead.",
      });
    }
    redirect(303, welcome);
  }

  const { error } = await locals.supabase.auth.signInWithPassword({ email, password });
  if (error) return refuse(data, explainAuth(error));
  redirect(303, next);
}

export async function signOut({ locals }: RequestEvent) {
  await locals.supabase.auth.signOut({ scope: "local" });
  redirect(303, "/login");
}

export async function sendReset({ request, locals, url }: RequestEvent) {
  const data = await request.formData();
  const email = field(data, "email");
  if (!email) return refuse(data, "Enter your email.");
  const { error } = await locals.supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${url.origin}/auth/confirm?next=/reset-password`,
  });
  if (error) return refuse(data, explainAuth(error));
  return answer(data, { notice: "If that email has an account, a reset link is on its way." });
}

export async function setPassword({ request, locals }: RequestEvent) {
  const data = await request.formData();
  const password = String(data.get("password") ?? "");
  const problem = passwordProblem(password);
  if (problem) return refuse(data, problem);
  const { error } = await locals.supabase.auth.updateUser({ password });
  if (isAuthSessionMissingError(error)) {
    // Trying again can't work without a session. Clear what's left of it, or /login would skip to the dashboard.
    await locals.supabase.auth.signOut({ scope: "local" });
    redirect(303, "/login?problem=link");
  }
  if (error) return refuse(data, explainAuth(error));
  redirect(303, "/dashboard");
}
