import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { createClient } from "./supabase/server";
import { withNext } from "./text";

export const getUserId = cache(async () => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  return data?.claims.sub ?? null;
});

export const getProfile = cache(async () => {
  const id = await getUserId();
  if (!id) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.from("profiles").select("id, name").eq("id", id).maybeSingle();
  if (error) throw error;
  return data;
});

/** Sends people to sign in, or to add their name, and brings them back to `next` after. */
export async function requireProfile(next: string) {
  if (!(await getUserId())) redirect(withNext("/login", next));
  const profile = await getProfile();
  if (!profile) redirect(withNext("/payment-details", next));
  return profile;
}
