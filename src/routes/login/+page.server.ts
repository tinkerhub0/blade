import { redirect } from "@sveltejs/kit";
import { enter } from "#lib/server/auth.ts";
import { getUserId } from "#lib/server/session.ts";
import { safeNext } from "#lib/text.ts";
import type { Actions, PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ locals, url }) => {
  const next = safeNext(url.searchParams.get("next"));
  if (await getUserId(locals)) redirect(303, next);
  return { title: "Sign in · Blade", next, problem: url.searchParams.get("problem") === "link" };
};

export const actions: Actions = { enter };
