import type { Database } from "#lib/supabase/database.types.ts";

type Functions = Database["public"]["Functions"];
type Tables = Database["public"]["Tables"];

export type Org = Functions["get_org"]["Returns"][number];
export type MyOrg = Functions["my_orgs"]["Returns"][number];
export type Member = Functions["get_members"]["Returns"][number];
export type Visibility = Database["public"]["Enums"]["org_visibility"];
export type PaymentDetails = Tables["payment_details"]["Row"];

/** The generated types can't tell which columns of a function come back null, so say it here. */
export type LedgerEntry = Omit<
  Functions["get_ledger"]["Returns"][number],
  "title" | "person" | "message" | "balance" | "receipt_id"
> & {
  title: string | null;
  person: string | null;
  message: string | null;
  balance: number | null;
  receipt_id: string | null;
};

/** A receipt with the name of whoever sent it. */
export type Receipt = Tables["receipts"]["Row"] & { name: string };

export type Donation = {
  id: string;
  amount: number;
  donor_name: string | null;
  message: string | null;
  reference: string;
  created_at: string;
};

export type SentPayout = { id: string; at: string; to: string; what: string; amount: number };

export type NavLink = { href: string; label: string; badge?: number };

export type ActionCardProps = { href: string; title: string; detail: string; action: string; dark?: boolean };

/** What a form shows after it's sent. `ok` changes every time it works. */
export type FormState = { error?: string; notice?: string; ok?: number };

/** What a donation needs to be paid. The demo leaves the payment parts empty. */
export type Pay = { amount: number; upiId: string; owner: string; reference: string; link: string; qr: string };
export type DonationState = FormState & { pay?: Pay };
