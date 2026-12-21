"use server";

import type { PostgrestError } from "@supabase/supabase-js";
import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import type { FormState } from "@/components/form";
import { explain } from "@/lib/errors";
import { parseRupees } from "@/lib/money";
import { createClient } from "@/lib/supabase/server";

/**
 * Who may do what is decided inside each database function, not here.
 * These only read the form, call the function and refresh the page.
 */
const text = (form: FormData, key: string) => String(form.get(key) ?? "").trim();

function finish(error: PostgrestError | null): FormState {
  if (error) return { error: explain(error) };
  refresh();
  return { ok: Date.now() };
}

export async function reviewReceipt(_: FormState, form: FormData): Promise<FormState> {
  const supabase = await createClient();
  const receipt = text(form, "receipt");
  const note = text(form, "note");
  if (form.get("decision") === "send_back") {
    if (!note) return { error: "Add a note so they know what to fix." };
    if (note.length > 300) return { error: "Keep the note under 300 characters." };
    const { error } = await supabase.rpc("send_back_receipt", { p_receipt: receipt, p_note: note });
    if (error) return { error: explain(error) };
  } else {
    const { error } = await supabase.rpc("approve_receipt", { p_receipt: receipt });
    if (error) return { error: explain(error) };
  }
  redirect(`/o/${text(form, "slug")}/receipts`);
}

export async function markPaid(_: FormState, form: FormData): Promise<FormState> {
  const reference = text(form, "reference");
  if (reference.length > 60) return { error: "Keep the reference under 60 characters." };
  const supabase = await createClient();
  const { error } = await supabase.rpc("mark_paid", {
    p_org: text(form, "org"),
    p_receipts: form.getAll("receipt").map(String),
    p_reference: reference,
  });
  return finish(error);
}

export async function giveAdvance(_: FormState, form: FormData): Promise<FormState> {
  const amount = parseRupees(form.get("amount"));
  if (!amount) return { error: "Enter how much you sent." };
  const supabase = await createClient();
  const { error } = await supabase.rpc("give_advance", {
    p_org: text(form, "org"),
    p_user: text(form, "person"),
    p_amount: amount,
  });
  return finish(error);
}

export async function raiseBudget(_: FormState, form: FormData): Promise<FormState> {
  const amount = parseRupees(form.get("amount"));
  if (!amount) return { error: "Enter how much to add." };
  const supabase = await createClient();
  const { error } = await supabase.rpc("raise_budget", { p_org: text(form, "org"), p_amount: amount });
  return finish(error);
}

export async function setVisibility(_: FormState, form: FormData): Promise<FormState> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("set_visibility", {
    p_org: text(form, "org"),
    p_visibility: form.get("visibility") === "public" ? "public" : "invite",
  });
  return finish(error);
}

export async function answerJoinRequest(_: FormState, form: FormData): Promise<FormState> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("answer_join_request", {
    p_org: text(form, "org"),
    p_user: text(form, "person"),
    p_accept: form.get("answer") === "yes",
  });
  return finish(error);
}

export async function answerDonation(_: FormState, form: FormData): Promise<FormState> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("answer_donation", {
    p_donation: text(form, "donation"),
    p_received: form.get("answer") === "yes",
  });
  return finish(error);
}

export type ReceiptInput = {
  slug: string;
  orgId: string;
  amount: string;
  title: string;
  /** Null when the form didn't ask, or they left it empty. */
  date: string | null;
  /** Where the browser put the file. Null keeps the file already on a receipt being fixed. */
  path: string | null;
  fix: string | null;
};

export async function submitReceipt(input: ReceiptInput): Promise<FormState> {
  const amount = parseRupees(input.amount);
  const title = input.title.trim();
  if (!amount) return { error: "Enter how much you spent." };
  if (!title) return { error: "Say what it was for." };
  if (title.length > 120) return { error: "Keep what it was for under 120 characters." };
  const supabase = await createClient();
  const { data: id, error } = await supabase.rpc("submit_receipt", {
    p_org: input.orgId,
    p_amount: amount,
    p_title: title,
    // The generated types miss that these can be null.
    p_date: input.date as string,
    p_file_path: input.path as string,
    p_fix: input.fix ?? undefined,
  });
  if (error) return { error: explain(error) };
  redirect(`/o/${encodeURIComponent(input.slug)}/receipts/${id}`);
}
