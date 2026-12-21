import type { ActionCardProps } from "@/components/action-card";
import type { NavLink } from "@/components/side-nav";
import type { Member, Org, Receipt } from "./data";
import { rupees } from "./money";
import { count, firstName, list, shortDate, withNext } from "./text";

export type Owed = { userId: string; name: string; total: number; receipts: Receipt[] };

/** Approved receipts that still have to be paid back, grouped by person. */
export function groupOwed(receipts: Receipt[]): Owed[] {
  const people = new Map<string, Owed>();
  for (const receipt of receipts) {
    const person = people.get(receipt.user_id) ?? {
      userId: receipt.user_id,
      name: receipt.name,
      total: 0,
      receipts: [],
    };
    person.total += receipt.owed;
    person.receipts.push(receipt);
    people.set(receipt.user_id, person);
  }
  return [...people.values()];
}

/** The pages someone in the org can open. The numbers are receipts to review and people to pay back. */
export function orgLinks(org: Org, base: string, donationPage: string, pending: number, owed: number) {
  const links: NavLink[] = org.is_owner
    ? [
        { href: base, label: "Overview" },
        { href: `${base}/receipts`, label: "Review receipts", badge: pending },
        { href: `${base}/payouts`, label: "Payouts", badge: owed },
        { href: `${base}/members`, label: "Members" },
      ]
    : [
        { href: base, label: "Overview" },
        { href: `${base}/upload`, label: "Upload receipt" },
        { href: `${base}/members`, label: "Members" },
      ];
  if (org.visibility === "public") links.push({ href: donationPage, label: "Donation page" });
  return links;
}

/** What's waiting on the owner. `asking` is the names of people who want to join. */
export function ownerCards(org: Org, base: string, pending: Receipt[], owed: Owed[], asking: string[]) {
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
  if (asking.length > 0) {
    cards.push({
      href: `${base}/members`,
      title: `${count(asking.length, "person", "people")} asking to join`,
      detail: names(asking),
      action: "Answer",
    });
  }
  if (org.visibility === "public" && !org.owner_takes_upi) {
    cards.push({
      href: withNext("/payment-details", base),
      title: "Add your UPI ID to take donations",
      detail: "Donors pay you directly, so the page needs it",
      action: "Add",
    });
  }
  return cards;
}

/** What's waiting on a member. */
export function memberCards(
  org: Org,
  base: string,
  me: Member | undefined,
  sentBack: Pick<Receipt, "id" | "title" | "review_note">[],
) {
  const cards: ActionCardProps[] = sentBack.map((receipt) => ({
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
  return cards;
}

function names(people: string[]) {
  const first = people.slice(0, 3).map(firstName);
  return list(people.length > 3 ? [...first.slice(0, 2), `${people.length - 2} others`] : first);
}
