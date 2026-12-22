import { redirect } from "@sveltejs/kit";
import { withNext } from "#lib/text.ts";

/** Reads once per request, however many loads ask, so a layout and its page share the answer. */
export function once<T>(locals: App.Locals, key: string, read: () => Promise<T>): Promise<T> {
  let reading = locals.reads.get(key) as Promise<T> | undefined;
  if (!reading) {
    reading = read();
    locals.reads.set(key, reading);
  }
  return reading;
}

export const getUserId = (locals: App.Locals) =>
  once(locals, "user", async () => {
    const { data } = await locals.supabase.auth.getClaims();
    return data?.claims.sub ?? null;
  });

export const getProfile = (locals: App.Locals) =>
  once(locals, "profile", async () => {
    const id = await getUserId(locals);
    if (!id) return null;
    const { data, error } = await locals.supabase.from("profiles").select("id, name").eq("id", id).maybeSingle();
    if (error) throw error;
    return data;
  });

/** Sends people to sign in, or to add their name, and brings them back to `next` after. */
export async function requireProfile(locals: App.Locals, next: string) {
  if (!(await getUserId(locals))) redirect(303, withNext("/login", next));
  const profile = await getProfile(locals);
  if (!profile) redirect(303, withNext("/payment-details", next));
  return profile;
}
