import "server-only";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { requireProfile } from "./session";
import { createClient } from "./supabase/server";
import type { Database } from "./supabase/database.types";

type Functions = Database["public"]["Functions"];
export type Org = Functions["get_org"]["Returns"][number];
export type MyOrg = Functions["my_orgs"]["Returns"][number];
export type Member = Functions["get_members"]["Returns"][number];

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

/** Null when the org doesn't exist or is invite-only and you're not in it. */
export const getOrg = cache(async (slug: string): Promise<Org | null> => {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_org", { p_slug: slug });
  if (error) throw error;
  return data[0] ?? null;
});

export const getLedger = cache(async (slug: string) => {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_ledger", { p_slug: slug });
  if (error) throw error;
  return data as LedgerEntry[];
});

export const getMyOrgs = cache(async (): Promise<MyOrg[]> => {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("my_orgs");
  if (error) throw error;
  return data;
});

export const getMembers = cache(async (orgId: string): Promise<Member[]> => {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_members", { p_org: orgId });
  if (error) throw error;
  return data;
});

/** For pages inside an org. People outside a public org land on its public page instead. */
export async function requireMember(slug: string) {
  const profile = await requireProfile(`/o/${slug}`);
  const org = await getOrg(slug);
  if (!org) notFound();
  if (!org.is_member) redirect(`/d/${org.slug}`);
  return { profile, org };
}

export async function requireOwner(slug: string) {
  const { profile, org } = await requireMember(slug);
  if (!org.is_owner) redirect(`/o/${org.slug}`);
  return { profile, org };
}

const receiptColumns =
  "id, org_id, user_id, amount, title, receipt_date, file_path, status, review_note, from_advance, owed, submitted_at, decided_at, paid_at, payment_reference, org_members!inner(profiles!inner(name))";

function withName<T extends { org_members: { profiles: { name: string } } }>({ org_members, ...receipt }: T) {
  return { ...receipt, name: org_members.profiles.name };
}

/** Oldest first, so nobody waits behind newer receipts. */
export const getPendingReceipts = cache(async (orgId: string) => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("receipts")
    .select(receiptColumns)
    .eq("org_id", orgId)
    .eq("status", "pending")
    .order("submitted_at");
  if (error) throw error;
  return data.map(withName);
});

export const getReceipt = cache(async (orgId: string, id: string) => {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("receipts")
    .select(receiptColumns)
    .eq("org_id", orgId)
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return data && withName(data);
});

export type Receipt = NonNullable<Awaited<ReturnType<typeof getReceipt>>>;

/** Approved receipts the owner still has to pay back, grouped by person, oldest first. */
export const getOwed = cache(async (orgId: string) => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("receipts")
    .select(receiptColumns)
    .eq("org_id", orgId)
    .eq("status", "approved")
    .gt("owed", 0)
    .is("paid_at", null)
    .order("decided_at");
  if (error) throw error;

  const people = new Map<string, { userId: string; name: string; total: number; receipts: Receipt[] }>();
  for (const receipt of data.map(withName)) {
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
});

/** A link to the file that stops working after an hour. Storage only signs it for members. */
export async function getReceiptUrl(path: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.storage.from("receipts").createSignedUrl(path, 3600);
  if (error) {
    console.error("Couldn't sign receipt url", error);
    return null;
  }
  return data.signedUrl;
}
