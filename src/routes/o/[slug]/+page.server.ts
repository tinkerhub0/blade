import { getLedger, getMembers, getOwed, getPendingReceipts, requireMember } from "#lib/server/data.ts";
import { answerDonation, raiseBudget } from "#lib/server/org-actions.ts";
import { memberCards, ownerCards } from "#lib/tasks.ts";
import type { Org } from "#lib/types.ts";
import type { Actions, PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ locals, params }) => {
  const { org, profile } = await requireMember(locals, params.slug);
  const [entries, { cards, donations }] = await Promise.all([
    getLedger(locals, org.slug),
    org.is_owner ? ownerTasks(locals, org) : memberTasks(locals, org, profile.id),
  ]);
  return { org, entries, cards, donations };
};

async function ownerTasks(locals: App.Locals, org: Org) {
  const [pending, owed, donations, requests] = await Promise.all([
    getPendingReceipts(locals, org.id),
    getOwed(locals, org.id),
    locals.supabase
      .from("donations")
      .select("id, amount, donor_name, message, reference, created_at")
      .eq("org_id", org.id)
      .eq("status", "pending")
      .order("created_at"),
    locals.supabase.from("join_requests").select("profiles(name)").eq("org_id", org.id).order("created_at"),
  ]);
  if (donations.error) throw donations.error;
  if (requests.error) throw requests.error;

  const asking = requests.data.map((request) => request.profiles.name);
  return { cards: ownerCards(org, `/o/${org.slug}`, pending, owed, asking), donations: donations.data };
}

async function memberTasks(locals: App.Locals, org: Org, userId: string) {
  const [members, sentBack] = await Promise.all([
    getMembers(locals, org.id),
    locals.supabase
      .from("receipts")
      .select("id, title, review_note")
      .eq("org_id", org.id)
      .eq("user_id", userId)
      .eq("status", "sent_back")
      .order("decided_at"),
  ]);
  if (sentBack.error) throw sentBack.error;

  const me = members.find((member) => member.user_id === userId);
  return { cards: memberCards(org, `/o/${org.slug}`, me, sentBack.data), donations: [] };
}

export const actions: Actions = { raise: raiseBudget, answer: answerDonation };
