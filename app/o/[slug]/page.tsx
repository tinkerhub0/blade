import Link from "next/link";
import { ActionCard, type ActionCardProps } from "@/components/action-card";
import { LabelledBudgetBar } from "@/components/bar";
import { CopyButton } from "@/components/copy-button";
import { Ledger } from "@/components/ledger";
import { compact, outline, primary } from "@/components/ui";
import { getLedger, getMembers, getOwed, getPendingReceipts, requireMember, type Org } from "@/lib/data";
import { rupees } from "@/lib/money";
import { createClient } from "@/lib/supabase/server";
import { count, firstName, list, shortDate } from "@/lib/text";
import { DonationsToConfirm } from "./donations-to-confirm";
import { RaiseBudget } from "./raise-budget";

export default async function OverviewPage({ params }: PageProps<"/o/[slug]">) {
  const { org, profile } = await requireMember((await params).slug);
  const [entries, { cards, donations }] = await Promise.all([
    getLedger(org.slug),
    org.is_owner ? ownerTasks(org) : memberTasks(org, profile.id),
  ]);

  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4 pt-7 lg:pt-8">
        <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2">
          <h1 className="display text-[30px] leading-[1.1] break-words sm:text-[34px]">{org.name}</h1>
          <span className="flex h-[29px] items-center rounded-full border border-outline px-[11px] text-[14px] font-medium">
            {org.visibility === "public" ? "Public org" : "Invite only"}
          </span>
        </div>
        <div className="flex gap-[10px] max-sm:w-full">
          {org.visibility === "public" && (
            <CopyButton
              path={`/d/${org.slug}`}
              done="Link copied"
              className={`${outline} ${compact} max-sm:flex-[1.3] max-sm:px-2 sm:min-w-[188px]`}
            >
              Share donation page
            </CopyButton>
          )}
          <Link href={`/o/${org.slug}/upload`} className={`${primary} ${compact} font-bold max-sm:flex-1 max-sm:px-2`}>
            Upload receipt
          </Link>
        </div>
      </header>

      <section aria-label="Budget" className="mt-9 lg:mt-[32.5px]">
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2">
          <p className="figure text-[68px] tracking-[-0.045em] sm:text-[100px]">{rupees(org.balance)}</p>
          <p className="text-[18px] text-muted sm:text-[20px]">left of {rupees(org.budget_set + org.donated)}</p>
          {org.is_owner && <RaiseBudget orgId={org.id} />}
        </div>
        <div className="mt-6 lg:mt-5">
          <LabelledBudgetBar spent={org.spent} held={org.held} free={org.free} />
        </div>
      </section>

      {cards.length > 0 && (
        <div className={`mt-9 grid gap-4 ${cards.length > 1 ? "sm:grid-cols-2" : ""}`}>
          {cards.map((card) => (
            <ActionCard key={card.title} {...card} />
          ))}
        </div>
      )}
      {donations.length > 0 && <DonationsToConfirm donations={donations} />}

      <section className="mt-[36.5px]">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4">
          <h2 className="display text-[24px] leading-8 tracking-[-0.01em]">Transactions</h2>
          <p className="text-[15px] text-muted">
            {org.visibility === "public"
              ? `Anyone can see entries. ${org.members === 1 ? "Only you" : `The ${org.members} members`} can open receipts`
              : org.members === 1
                ? "Everyone who joins can see every entry and receipt"
                : `${org.members === 2 ? "Both" : `All ${org.members}`} members can see every entry and receipt`}
          </p>
        </div>
        <div className="mt-[15px]">
          <Ledger entries={entries} slug={org.slug} />
        </div>
      </section>
    </>
  );
}

type Tasks = { cards: ActionCardProps[]; donations: React.ComponentProps<typeof DonationsToConfirm>["donations"] };

async function ownerTasks(org: Org): Promise<Tasks> {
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

  const base = `/o/${org.slug}`;
  const cards: ActionCardProps[] = [];
  if (pending.length > 0) {
    const total = pending.reduce((sum, receipt) => sum + receipt.amount, 0);
    const people = [...new Set(pending.map((receipt) => receipt.name))];
    cards.push({
      href: `${base}/receipts`,
      title: `${count(pending.length, "receipt")} to review`,
      detail: `${rupees(total)} from ${names(people)}`,
      action: "Review",
      dark: true,
    });
  }
  if (owed.length === 1) {
    const [person] = owed;
    const approved = person.receipts[person.receipts.length - 1].decided_at!;
    cards.push({
      href: `${base}/payouts`,
      title: `Pay ${firstName(person.name)} back ${rupees(person.total)}`,
      detail: `Approved ${shortDate(approved)}, not paid yet`,
      action: "Pay",
    });
  } else if (owed.length > 1) {
    cards.push({
      href: `${base}/payouts`,
      title: `Pay ${owed.length} people back ${rupees(owed.reduce((sum, person) => sum + person.total, 0))}`,
      detail: names(owed.map((person) => person.name)),
      action: "Pay",
    });
  }
  if (requests.data.length > 0) {
    cards.push({
      href: `${base}/members`,
      title: `${count(requests.data.length, "person", "people")} asking to join`,
      detail: names(requests.data.map((request) => request.profiles.name)),
      action: "Answer",
    });
  }
  if (org.visibility === "public" && !org.owner_takes_upi) {
    cards.push({
      href: `/payment-details?next=${encodeURIComponent(base)}`,
      title: "Add your UPI ID to take donations",
      detail: "Donors pay you directly, so the page needs it",
      action: "Add",
    });
  }
  return { cards, donations: donations.data };
}

async function memberTasks(org: Org, userId: string): Promise<Tasks> {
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

  const base = `/o/${org.slug}`;
  const me = members.find((member) => member.user_id === userId);
  const cards: ActionCardProps[] = sentBack.data.map((receipt) => ({
    href: `${base}/receipts/${receipt.id}`,
    title: `${receipt.title} was sent back`,
    detail: `“${receipt.review_note}”`,
    action: "Fix",
    dark: true,
  }));
  if (me && me.owed > 0) {
    cards.push({
      href: `${base}/members`,
      title: `${firstName(org.owner_name)} owes you ${rupees(me.owed)}`,
      detail: "Approved, not paid yet",
      action: "See",
    });
  }
  if (me && me.holding > 0) {
    cards.push({
      href: `${base}/upload`,
      title: `You hold a ${rupees(me.holding)} advance`,
      detail: "Your next receipts use it first",
      action: "Upload",
    });
  }
  return { cards, donations: [] };
}

function names(people: string[]) {
  const first = people.slice(0, 3).map(firstName);
  return list(people.length > 3 ? [...first.slice(0, 2), `${people.length - 2} others`] : first);
}
