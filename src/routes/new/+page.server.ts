import { redirect } from "@sveltejs/kit";
import { explain } from "#lib/errors.ts";
import { parseRupees } from "#lib/money.ts";
import { field, refuse } from "#lib/server/forms.ts";
import { requireProfile } from "#lib/server/session.ts";
import type { Actions, PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ locals }) => {
  await requireProfile(locals, "/new");
  return { title: "Create an org or event · Blade" };
};

export const actions: Actions = {
  async create({ request, locals }) {
    const data = await request.formData();
    const name = field(data, "name");
    const budget = parseRupees(data.get("budget"));
    if (name.length < 2) return refuse(data, "Give it a name.");
    if (name.length > 60) return refuse(data, "Keep the name under 60 characters.");
    if (!budget) return refuse(data, "Set a starting budget above ₹0.");

    const { data: slug, error } = await locals.supabase.rpc("create_org", {
      p_name: name,
      p_budget: budget,
      p_visibility: data.get("visibility") === "public" ? "public" : "invite",
    });
    if (error) return refuse(data, explain(error));
    redirect(303, `/o/${slug}`);
  },
};
