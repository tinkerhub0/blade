"use server";

import { isAuthSessionMissingError, type AuthError } from "@supabase/supabase-js";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { FormState } from "@/components/form";
import { createClient } from "@/lib/supabase/server";
import { safeNext, withNext } from "@/lib/text";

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

const origin = async () => (await headers()).get("origin") ?? "";

export async function enter(_: FormState, form: FormData): Promise<FormState> {
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  const next = safeNext(form.get("next"));
  if (!email) return { error: "Enter your email." };
  if (!password) return { error: "Enter your password." };

  const supabase = await createClient();

  if (form.get("intent") === "create") {
    const problem = passwordProblem(password);
    if (problem) return { error: problem };
    const welcome = /^\/payment-details(\?|$)/.test(next) ? next : withNext("/payment-details", next);
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: `${await origin()}/auth/confirm?next=${encodeURIComponent(welcome)}` },
    });
    if (error) return { error: explainAuth(error) };
    if (!data.session) {
      return { notice: "Check your email for a link to finish. If you already have an account, sign in instead." };
    }
    redirect(welcome);
  }

  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: explainAuth(error) };
  redirect(next);
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "local" });
  redirect("/login");
}

export async function sendReset(_: FormState, form: FormData): Promise<FormState> {
  const email = String(form.get("email") ?? "").trim();
  if (!email) return { error: "Enter your email." };
  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${await origin()}/auth/confirm?next=/reset-password`,
  });
  if (error) return { error: explainAuth(error) };
  return { notice: "If that email has an account, a reset link is on its way." };
}

export async function setPassword(_: FormState, form: FormData): Promise<FormState> {
  const password = String(form.get("password") ?? "");
  const problem = passwordProblem(password);
  if (problem) return { error: problem };
  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password });
  if (isAuthSessionMissingError(error)) {
    // Trying again can't work without a session. Clear what's left of it, or /login would skip to the dashboard.
    await supabase.auth.signOut({ scope: "local" });
    redirect("/login?problem=link");
  }
  if (error) return { error: explainAuth(error) };
  redirect("/dashboard");
}
