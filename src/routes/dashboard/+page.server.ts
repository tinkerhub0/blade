import { getMyOrgs } from "#lib/server/data.ts";
import { requireProfile } from "#lib/server/session.ts";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ locals }) => {
  const profile = await requireProfile(locals, "/dashboard");
  const [orgs, owedReceipts] = await Promise.all([
    getMyOrgs(locals),
    locals.supabase
      .from("receipts")
      .select("title, org_id")
      .eq("user_id", profile.id)
      .eq("status", "approved")
      .gt("owed", 0)
      .is("paid_at", null),
  ]);
  if (owedReceipts.error) throw owedReceipts.error;
  return { title: "Dashboard · Blade", profile, orgs, receipts: owedReceipts.data };
};
