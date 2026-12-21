import type { Donation } from "@/app/o/[slug]/donations-to-confirm";
import type { Details } from "@/app/o/[slug]/payouts/payout-card";
import type { SentPayout } from "@/components/sent-payouts";
import type { LedgerEntry, Member, Org, Receipt } from "@/lib/data";
import { groupOwed } from "@/lib/tasks";
import { today } from "@/lib/text";

/**
 * A made-up org that lives in the browser. Nothing in here reaches the database: these are plain
 * versions of the functions in supabase/migrations, so the demo adds up the same way Blade does.
 */

export type Slip = { shop: string; item: string };
/** `printed` is the total on the paper, which might not be what the person claims. */
type DemoReceipt = Receipt & { slip: Slip; printed: number };
type Task = "send" | "review" | "pay" | "donate" | "confirm";

export type State = {
  budget: { id: string; kind: "start" | "raise"; amount: number; at: string }[];
  donations: (Donation & { status: "pending" | "received" | "dismissed"; decided_at: string })[];
  advances: { id: string; user_id: string; amount: number; created_at: string }[];
  receipts: DemoReceipt[];
  /** Which steps of the tour have been done, in whatever order. */
  done: Task[];
};

export const names: Record<string, string> = {
  anjali: "Anjali Menon",
  dev: "Dev Thomas",
  meera: "Meera Pillai",
  fathima: "Fathima K",
  rahul: "Rahul Nair",
};
const OWNER = "anjali";

/** Nobody can really be paid with these: no bank uses these handles or codes. */
const upi = (user_id: string, upi_id: string): Details => ({
  user_id, method: "upi", upi_id, account_name: null, account_number: null, ifsc: null, updated_at: "",
});
export const paymentDetails: Record<string, Details> = {
  dev: upi("dev", "dev.thomas@example"),
  meera: upi("meera", "meera.pillai@example"),
  fathima: upi("fathima", "fathima.k@example"),
  rahul: {
    user_id: "rahul", method: "bank", upi_id: null, account_name: "Rahul Nair", account_number: "000012345678",
    ifsc: "DEMO0001234", updated_at: "",
  },
};

/** What Dev can pretend to have bought. The last one costs more than the advance Dev holds. */
export const samples: (Slip & { title: string; amount: number })[] = [
  { shop: "TECHNO MART", item: "Cables x2", title: "HDMI cables", amount: 420_00 },
  { shop: "CITY PRINTS", item: "Lanyard x60", title: "Lanyards for volunteers", amount: 720_00 },
  { shop: "OVEN STORY", item: "Pizza x6", title: "Dinner for the night crew", amount: 1350_00 },
];

/** The story so far, counted back from `now` so it always looks recent. */
export function start(now: number): State {
  const ago = (days: number) => new Date(now - days * 86_400_000).toISOString();
  const receipt = (
    user: string,
    title: string,
    amount: number,
    slip: Slip,
    sent: number,
    rest: Partial<Receipt> = {},
  ): DemoReceipt => ({
    ...blank(`r${sent}`, user, title, amount, ago(sent)),
    receipt_date: ago(sent),
    slip,
    printed: amount,
    ...rest,
  });
  return {
    budget: [{ id: "b1", kind: "start", amount: 5000_00, at: ago(13) }],
    donations: [
      { id: "d1", amount: 1500_00, donor_name: "Nikhil Varma", message: null, reference: "", created_at: ago(9), status: "received", decided_at: ago(9) },
      { id: "d2", amount: 1000_00, donor_name: "Sana Rahman", message: "Good luck, all of you!", reference: "", created_at: ago(4), status: "received", decided_at: ago(4) },
    ],
    advances: [
      { id: "a1", user_id: "dev", amount: 1500_00, created_at: ago(6) },
      { id: "a2", user_id: "meera", amount: 500_00, created_at: ago(3) },
    ],
    receipts: [
      receipt("rahul", "Banner printing", 850_00, { shop: "FLEX PRINTS", item: "Banner 6x3" }, 8, {
        status: "approved", owed: 850_00, decided_at: ago(7), paid_at: ago(6.9),
      }),
      receipt("fathima", "Extension boards, 4", 1240_00, { shop: "CITY ELECTRICALS", item: "Ext board x4" }, 6, {
        status: "approved", owed: 1240_00, decided_at: ago(5),
      }),
      receipt("dev", "Sticker sheets", 600_00, { shop: "PRINT HOUSE", item: "Stickers x40" }, 3, {
        status: "approved", from_advance: 600_00, decided_at: ago(2),
      }),
      receipt("rahul", "Snacks for 30", 1120_00, { shop: "CORNER BAKERY", item: "Samosa, tea" }, 1),
      receipt("meera", "Name tags and markers", 340_00, { shop: "PAPER MART", item: "Tags, markers" }, 0.2),
    ],
    done: [],
  };
}

function blank(id: string, user: string, title: string, amount: number, at: string): Receipt {
  return {
    id, org_id: "", user_id: user, name: names[user], amount, title, receipt_date: null, file_path: "",
    status: "pending", review_note: null, from_advance: 0, owed: 0, submitted_at: at, decided_at: null, paid_at: null,
    payment_reference: null,
  };
}

// ---- Reading

const sum = <T,>(items: T[], amount: (item: T) => number) => items.reduce((total, item) => total + amount(item), 0);
const approved = (state: State) => state.receipts.filter((receipt) => receipt.status === "approved");
export const pendingReceipts = (state: State) => state.receipts.filter((receipt) => receipt.status === "pending");
export const pendingDonations = (state: State) => state.donations.filter((donation) => donation.status === "pending");
const unpaid = (state: State) => approved(state).filter((receipt) => receipt.owed > 0 && !receipt.paid_at);
export const owed = (state: State) => groupOwed(unpaid(state));

const given = (state: State, user: string) =>
  sum(state.advances.filter((advance) => advance.user_id === user), (advance) => advance.amount);
const used = (state: State, user: string) =>
  sum(approved(state).filter((receipt) => receipt.user_id === user), (receipt) => receipt.from_advance);

/** `viewer` is a member's id, or null for someone outside the org. */
export function readOrg(state: State, viewer: string | null): Org {
  const received = state.donations.filter((donation) => donation.status === "received");
  const budget_set = sum(state.budget, (entry) => entry.amount);
  const donated = sum(received, (donation) => donation.amount);
  const spent = sum(approved(state), (receipt) => receipt.amount);
  const held = sum(Object.keys(names), (user) => given(state, user) - used(state, user));
  return {
    id: "demo", slug: "demo", name: "Monsoon Hack", visibility: "public",
    owner_id: OWNER, owner_name: names[OWNER], owner_takes_upi: true,
    is_member: viewer !== null, is_owner: viewer === OWNER, has_requested: false,
    members: Object.keys(names).length,
    budget_set, raised: state.budget.length > 1, donated, donors: received.length,
    spent, held, balance: budget_set + donated - spent, free: budget_set + donated - spent - held,
  };
}

export function readMembers(state: State): Member[] {
  return Object.keys(names).map((user) => {
    const theirs = state.receipts.filter((receipt) => receipt.user_id === user);
    return {
      user_id: user, name: names[user], is_owner: user === OWNER,
      given: given(state, user), used: used(state, user), holding: given(state, user) - used(state, user),
      owed: sum(unpaid(state).filter((receipt) => receipt.user_id === user), (receipt) => receipt.owed),
      approved: theirs.filter((receipt) => receipt.status === "approved").length,
      in_review: theirs.filter((receipt) => receipt.status === "pending").length,
    };
  });
}

export function readLedger(state: State, viewer: string | null): LedgerEntry[] {
  type Entry = LedgerEntry & { effect: number };
  const entry = (id: string, kind: string, at: string, amount: number, effect: number, rest: Partial<Entry>): Entry => ({
    id, kind, at, amount, effect, title: null, person: null, message: null, status: "", balance: null, receipt_id: null, ...rest,
  });
  const receiptStatus = (receipt: Receipt) => {
    if (receipt.status === "pending") return "needs_review";
    if (receipt.status === "sent_back") return "sent_back";
    if (receipt.owed === 0) return "from_advance";
    if (receipt.user_id === OWNER) return "own";
    return receipt.paid_at ? "paid_back" : "to_pay";
  };
  const entries = [
    ...state.budget.map((b) =>
      entry(b.id, `budget_${b.kind}`, b.at, b.amount, b.amount, { status: "set", person: names[OWNER] }),
    ),
    ...state.donations
      .filter((d) => d.status === "received")
      .map((d) =>
        entry(d.id, "donation", d.decided_at, d.amount, d.amount, {
          status: "received", person: d.donor_name, message: d.message,
        }),
      ),
    // Receipts use up someone's oldest advance first.
    ...state.advances.map((a, index) => {
      const soFar = given({ ...state, advances: state.advances.slice(0, index + 1) }, a.user_id);
      const status = soFar <= used(state, a.user_id) ? "used" : "held";
      return entry(a.id, "advance", a.created_at, a.amount, 0, { status, person: names[a.user_id] });
    }),
    ...state.receipts
      .filter((r) => viewer || r.status !== "sent_back")
      .map((r) =>
        entry(r.id, "receipt", r.decided_at ?? r.submitted_at, r.amount, r.status === "approved" ? -r.amount : 0, {
          status: receiptStatus(r), title: r.title, person: r.name, receipt_id: viewer && r.id,
        }),
      ),
  ].sort((a, b) => a.at.localeCompare(b.at));

  let balance = 0;
  return entries
    .map(({ effect, ...rest }) => {
      balance += effect;
      return { ...rest, balance: ["needs_review", "sent_back"].includes(rest.status) ? null : balance };
    })
    .reverse();
}

export function readSent(state: State): SentPayout[] {
  return [
    ...state.advances.map((a) => ({ id: a.id, at: a.created_at, to: names[a.user_id], what: "Advance", amount: a.amount })),
    ...approved(state)
      .filter((r) => r.paid_at && r.user_id !== OWNER)
      .map((r) => ({ id: r.id, at: r.paid_at!, to: r.name, what: r.title, amount: r.owed })),
  ].sort((a, b) => b.at.localeCompare(a.at));
}

// ---- Changing. Each returns the new state, or why not.

/** What a form gets back when it worked. */
export const saved = () => ({ ok: Date.now() });

/** The demo as it was at the start, with dates counted from now. */
export const restart = () => start(Date.now());

/** Milliseconds since the page opened, for telling a double press from two presses. */
export const clock = () => performance.now();

const now = () => new Date().toISOString();
const newId = () => crypto.randomUUID();
const did = (state: State, task: Task) => (state.done.includes(task) ? state.done : [...state.done, task]);
const editReceipt = (state: State, id: string, edit: Partial<DemoReceipt>) =>
  state.receipts.map((receipt) => (receipt.id === id ? { ...receipt, ...edit } : receipt));

const TOO_MUCH = "That's more than is free to spend. Raise the budget first.";

export function raiseBudget(state: State, amount: number | null): State | string {
  if (!amount) return "Enter how much to add.";
  return { ...state, budget: [...state.budget, { id: newId(), kind: "raise", amount, at: now() }] };
}

export function giveAdvance(state: State, user_id: string, amount: number | null): State | string {
  if (!amount) return "Enter how much you sent.";
  if (amount > readOrg(state, OWNER).free) return TOO_MUCH;
  return { ...state, advances: [...state.advances, { id: newId(), user_id, amount, created_at: now() }] };
}

export function approve(state: State, id: string): State | string {
  const receipt = state.receipts.find((item) => item.id === id);
  if (receipt?.status !== "pending") return "That receipt is already reviewed.";
  const from_advance = Math.min(receipt.amount, given(state, receipt.user_id) - used(state, receipt.user_id));
  const owed = receipt.amount - from_advance;
  if (owed > readOrg(state, OWNER).free) return TOO_MUCH;
  // The owner can't owe themselves.
  const paid_at = receipt.user_id === OWNER ? now() : null;
  return {
    ...state,
    receipts: editReceipt(state, id, { status: "approved", decided_at: now(), from_advance, owed, paid_at }),
    done: did(state, "review"),
  };
}

export function sendBack(state: State, id: string, note: string): State | string {
  if (!note) return "Add a note so they know what to fix.";
  return {
    ...state,
    receipts: editReceipt(state, id, { status: "sent_back", decided_at: now(), review_note: note }),
    done: did(state, "review"),
  };
}

export function markPaid(state: State, ids: string[], reference: string): State {
  return {
    ...state,
    receipts: state.receipts.map((receipt) =>
      ids.includes(receipt.id) ? { ...receipt, paid_at: now(), payment_reference: reference || null } : receipt,
    ),
    done: did(state, "pay"),
  };
}

/** Returns the code for the payment note too, because the donor needs it. */
export function donate(state: State, amount: number, name: string, message: string) {
  const reference = newId().slice(0, 5).toUpperCase();
  const donation = { id: newId(), amount, donor_name: name || null, message: message || null, reference };
  const donations: State["donations"] = [
    ...state.donations,
    { ...donation, created_at: now(), decided_at: "", status: "pending" },
  ];
  return { state: { ...state, donations, done: did(state, "donate") }, reference };
}

export function answerDonation(state: State, id: string, received: boolean): State {
  return {
    ...state,
    donations: state.donations.map((donation) =>
      donation.id === id
        ? { ...donation, status: received ? "received" : "dismissed", decided_at: now() }
        : donation,
    ),
    done: did(state, "confirm"),
  };
}

export type Sending = { title: string; amount: number | null; date: string | null; slip: Slip | null; printed: number; fix: string | null };

/** Returns the receipt's id too, because the next screen shows it. */
export function sendReceipt(state: State, user: string, sending: Sending): { state: State; id: string } | string {
  const { amount, date, slip, printed, fix } = sending;
  const title = sending.title.trim();
  if (!slip) return "Add your receipt first.";
  if (!amount) return "Enter how much you spent.";
  if (!title) return "Say what it was for.";
  if (date && date > today()) return "The date on the receipt can't be in the future.";
  const id = fix ?? newId();
  const receipt = { ...blank(id, user, title, amount, now()), receipt_date: date, slip, printed };
  return {
    // Fixed receipts go to the back of the queue, like they do in Blade.
    state: { ...state, receipts: [...state.receipts.filter((item) => item.id !== id), receipt], done: did(state, "send") },
    id,
  };
}
