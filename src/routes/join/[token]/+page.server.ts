import { redirect } from "@sveltejs/kit";
import { explain } from "#lib/errors.ts";
import { refuse } from "#lib/server/forms.ts";
import { requireProfile } from "#lib/server/session.ts";
import type { Actions, PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ locals, params }) => {
  const { data, error } = await locals.supabase.rpc("peek_invite", { p_token: params.token });
  if (error) throw error;
  const invite = data[0] ?? null;
  if (invite?.is_member) redirect(303, `/o/${invite.slug}`);
  return { title: "You’re invited · Blade", token: params.token, invite };
};

export const actions: Actions = {
  async join({ request, locals, params }) {
    const data = await request.formData();
    await requireProfile(locals, `/join/${encodeURIComponent(params.token)}`);
    const { data: slug, error } = await locals.supabase.rpc("accept_invite", { p_token: params.token });
    if (error) return refuse(data, explain(error));
    redirect(303, `/o/${slug}`);
  },
};
