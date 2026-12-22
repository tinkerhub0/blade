import { getOwed, requireOwner } from "#lib/server/data.ts";
import { markPaid } from "#lib/server/org-actions.ts";
import type { Actions, PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ locals, params }) => {
  const { org } = await requireOwner(locals, params.slug);
  const owed = await getOwed(locals, org.id);

  const [details, advances, paid] = await Promise.all([
    locals.supabase
      .from("payment_details")
      .select("*")
      .in(
        "user_id",
        owed.map((person) => person.userId),
      ),
    locals.supabase
      .from("advances")
      .select("id, amount, created_at, org_members!inner(profiles!inner(name))")
      .eq("org_id", org.id),
    locals.supabase
      .from("receipts")
      .select("id, title, owed, paid_at, org_members!inner(profiles!inner(name))")
      .eq("org_id", org.id)
      .neq("user_id", org.owner_id)
      .not("paid_at", "is", null),
  ]);
  if (details.error) throw details.error;
  if (advances.error) throw advances.error;
  if (paid.error) throw paid.error;

  const sent = [
    ...advances.data.map((advance) => ({
      id: advance.id,
      at: advance.created_at,
      to: advance.org_members.profiles.name,
      what: "Advance",
      amount: advance.amount as number,
    })),
    ...paid.data.map((receipt) => ({
      id: receipt.id,
      at: receipt.paid_at!,
      to: receipt.org_members.profiles.name,
      what: receipt.title,
      amount: receipt.owed,
    })),
  ].sort((a, b) => b.at.localeCompare(a.at));

  return {
    title: `Payouts · ${org.name}`,
    org,
    people: owed.map((person) => ({
      userId: person.userId,
      name: person.name,
      total: person.total,
      receipts: person.receipts.map((receipt) => ({
        id: receipt.id,
        title: receipt.title,
        owed: receipt.owed,
        approved: receipt.decided_at!,
      })),
      details: details.data.find((row) => row.user_id === person.userId) ?? null,
    })),
    sent,
  };
};

export const actions: Actions = { pay: markPaid };
