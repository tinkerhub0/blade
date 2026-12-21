import { Overview } from "@/components/overview";
import { getLedger, getMembers, getOwed, getPendingReceipts, requireMember, type Org } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";
import { memberCards, ownerCards } from "@/lib/tasks";

export default async function OverviewPage({ params }: PageProps<"/o/[slug]">) {
  const { org, profile } = await requireMember((await params).slug);
  const [entries, { cards, donations }] = await Promise.all([
    getLedger(org.slug),
    org.is_owner ? ownerTasks(org) : memberTasks(org, profile.id),
  ]);
  return (
    <Overview
      org={org}
      base={`/o/${org.slug}`}
      donationPage={`/d/${org.slug}`}
      entries={entries}
      cards={cards}
      donations={donations}
    />
  );
}

async function ownerTasks(org: Org) {
  const supabase = await createClient();
  const [pending, owed, donations, requests] = await Promise.all([
    getPendingReceipts(org.id),
    getOwed(org.id),
    supabase
      .from("donations")
      .select("id, amount, donor_name, message, reference, created_at")
      .eq("org_id", org.id)
      .eq("status", "pending")
      .order("created_at"),
    supabase.from("join_requests").select("profiles(name)").eq("org_id", org.id).order("created_at"),
  ]);
  if (donations.error) throw donations.error;
  if (requests.error) throw requests.error;

  const asking = requests.data.map((request) => request.profiles.name);
  return { cards: ownerCards(org, `/o/${org.slug}`, pending, owed, asking), donations: donations.data };
}

async function memberTasks(org: Org, userId: string) {
  const supabase = await createClient();
  const [members, sentBack] = await Promise.all([
    getMembers(org.id),
    supabase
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
