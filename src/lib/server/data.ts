import { error, redirect } from "@sveltejs/kit";
import { groupOwed } from "#lib/tasks.ts";
import type { LedgerEntry, Member, MyOrg, Org } from "#lib/types.ts";
import { once, requireProfile } from "./session.ts";

/** Null when the org doesn't exist or is invite-only and you're not in it. */
export const getOrg = (locals: App.Locals, slug: string) =>
  once(locals, `org ${slug}`, async (): Promise<Org | null> => {
    const { data, error } = await locals.supabase.rpc("get_org", { p_slug: slug });
    if (error) throw error;
    return data[0] ?? null;
  });

export const getLedger = (locals: App.Locals, slug: string) =>
  once(locals, `ledger ${slug}`, async () => {
    const { data, error } = await locals.supabase.rpc("get_ledger", { p_slug: slug });
    if (error) throw error;
    return data as LedgerEntry[];
  });

export const getMyOrgs = (locals: App.Locals) =>
  once(locals, "my orgs", async (): Promise<MyOrg[]> => {
    const { data, error } = await locals.supabase.rpc("my_orgs");
    if (error) throw error;
    return data;
  });

export const getMembers = (locals: App.Locals, orgId: string) =>
  once(locals, `members ${orgId}`, async (): Promise<Member[]> => {
    const { data, error } = await locals.supabase.rpc("get_members", { p_org: orgId });
    if (error) throw error;
    return data;
  });

/** For pages inside an org. People outside a public org land on its public page instead. */
export async function requireMember(locals: App.Locals, slug: string) {
  const profile = await requireProfile(locals, `/o/${slug}`);
  const org = await getOrg(locals, slug);
  if (!org) error(404, "Not found");
  if (!org.is_member) redirect(303, `/d/${org.slug}`);
  return { profile, org };
}

export async function requireOwner(locals: App.Locals, slug: string) {
  const { profile, org } = await requireMember(locals, slug);
  if (!org.is_owner) redirect(303, `/o/${org.slug}`);
  return { profile, org };
}

const receiptColumns =
  "id, org_id, user_id, amount, title, receipt_date, file_path, status, review_note, from_advance, owed, submitted_at, decided_at, paid_at, payment_reference, org_members!inner(profiles!inner(name))";

function withName<T extends { org_members: { profiles: { name: string } } }>({ org_members, ...receipt }: T) {
  return { ...receipt, name: org_members.profiles.name };
}

/** Oldest first, so nobody waits behind newer receipts. */
export const getPendingReceipts = (locals: App.Locals, orgId: string) =>
  once(locals, `pending ${orgId}`, async () => {
    const { data, error } = await locals.supabase
      .from("receipts")
      .select(receiptColumns)
      .eq("org_id", orgId)
      .eq("status", "pending")
      .order("submitted_at");
    if (error) throw error;
    return data.map(withName);
  });

export const getReceipt = (locals: App.Locals, orgId: string, id: string) =>
  once(locals, `receipt ${orgId} ${id}`, async () => {
    if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
    const { data, error } = await locals.supabase
      .from("receipts")
      .select(receiptColumns)
      .eq("org_id", orgId)
      .eq("id", id)
      .maybeSingle();
    if (error) throw error;
    return data && withName(data);
  });

/** Approved receipts the owner still has to pay back, grouped by person, oldest first. */
export const getOwed = (locals: App.Locals, orgId: string) =>
  once(locals, `owed ${orgId}`, async () => {
    const { data, error } = await locals.supabase
      .from("receipts")
      .select(receiptColumns)
      .eq("org_id", orgId)
      .eq("status", "approved")
      .gt("owed", 0)
      .is("paid_at", null)
      .order("decided_at");
    if (error) throw error;
    return groupOwed(data.map(withName));
  });

/** A link to the file that stops working after an hour. Storage only signs it for members. */
export async function getReceiptUrl(locals: App.Locals, path: string) {
  const { data, error } = await locals.supabase.storage.from("receipts").createSignedUrl(path, 3600);
  if (error) {
    console.error("Couldn't sign receipt url", error);
    return null;
  }
  return data.signedUrl;
}
