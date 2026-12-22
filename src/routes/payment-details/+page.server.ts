import { redirect } from "@sveltejs/kit";
import { explain } from "#lib/errors.ts";
import { signOut } from "#lib/server/auth.ts";
import { field, refuse } from "#lib/server/forms.ts";
import { getProfile, getUserId } from "#lib/server/session.ts";
import { safeNext, withNext } from "#lib/text.ts";
import type { Actions, PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ locals, url }) => {
  const next = safeNext(url.searchParams.get("next"));
  const userId = await getUserId(locals);
  if (!userId) redirect(303, withNext("/login", withNext("/payment-details", next)));

  const [profile, details] = await Promise.all([
    getProfile(locals),
    locals.supabase.from("payment_details").select("*").eq("user_id", userId).maybeSingle(),
  ]);
  if (details.error) throw details.error;
  return { title: "Payment details · Blade", next, profile, details: details.data };
};

export const actions: Actions = {
  async save({ request, locals }) {
    const data = await request.formData();
    const next = safeNext(data.get("next"));
    const userId = await getUserId(locals);
    if (!userId) redirect(303, withNext("/login", withNext("/payment-details", next)));

    const name = field(data, "name").replace(/\s+/g, " ");
    if (!name) return refuse(data, "Add your name, so people know whose receipts they're looking at.");
    if (name.length > 60) return refuse(data, "Keep your name under 60 characters.");

    const later = data.get("intent") === "later";
    // People can add a UPI ID, a bank account or both. Owners can pay with whichever is there.
    const upiId = field(data, "upi_id");
    const bank = {
      account_name: field(data, "account_name"),
      account_number: field(data, "account_number").replace(/[\s-]/g, ""),
      ifsc: field(data, "ifsc").toUpperCase(),
    };
    const hasBank = Object.values(bank).some(Boolean);

    if (!later) {
      if (!upiId && !hasBank) return refuse(data, "Add a UPI ID or a bank account, so you can be paid back.");
      if (upiId && !/^[\w.-]{2,100}@[A-Za-z0-9.-]{2,64}$/.test(upiId)) {
        return refuse(data, "That UPI ID doesn't look right. It should look like name@bank.");
      }
      if (hasBank) {
        if (!bank.account_name) return refuse(data, "Add the name on the bank account.");
        if (!/^\d{6,18}$/.test(bank.account_number)) return refuse(data, "Account numbers are 6 to 18 digits.");
        if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(bank.ifsc)) {
          return refuse(data, "That IFSC doesn't look right. It's 11 characters, like SBIN0001234.");
        }
      }
    }

    const profile = await locals.supabase.from("profiles").upsert({ id: userId, name });
    if (profile.error) return refuse(data, explain(profile.error));

    if (!later) {
      // `method` is the tab they saved from, as long as that one is filled in.
      const method = (data.get("method") === "bank" && hasBank) || !upiId ? ("bank" as const) : ("upi" as const);
      const saved = await locals.supabase.from("payment_details").upsert({
        user_id: userId,
        method,
        upi_id: upiId || null,
        account_name: hasBank ? bank.account_name : null,
        account_number: hasBank ? bank.account_number : null,
        ifsc: hasBank ? bank.ifsc : null,
        updated_at: new Date().toISOString(),
      });
      if (saved.error) return refuse(data, explain(saved.error));
    }

    redirect(303, next);
  },
  signout: signOut,
};
