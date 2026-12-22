import { redirect } from "@sveltejs/kit";
import { setPassword } from "#lib/server/auth.ts";
import { getUserId } from "#lib/server/session.ts";
import type { Actions, PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ locals }) => {
  if (!(await getUserId(locals))) redirect(303, "/login?problem=link");
  return { title: "Pick a new password · Blade" };
};

export const actions: Actions = { save: setPassword };
