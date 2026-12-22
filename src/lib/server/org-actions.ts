import { redirect, type RequestEvent } from "@sveltejs/kit";
import { explain } from "#lib/errors.ts";
import { parseRupees } from "#lib/money.ts";
import { field, finish, refuse } from "./forms.ts";

/**
 * Who may do what is decided inside each database function, not here.
 * These only read the form, call the function and say how it went.
 */
type Event = RequestEvent<{ slug: string }>;

export async function reviewReceipt({ request, locals, params }: Event) {
  const data = await request.formData();
  const receipt = field(data, "receipt");
  const note = field(data, "note");
  if (data.get("decision") === "send_back") {
    if (!note) return refuse(data, "Add a note so they know what to fix.");
    if (note.length > 300) return refuse(data, "Keep the note under 300 characters.");
    const { error } = await locals.supabase.rpc("send_back_receipt", { p_receipt: receipt, p_note: note });
    if (error) return refuse(data, explain(error));
  } else {
    const { error } = await locals.supabase.rpc("approve_receipt", { p_receipt: receipt });
    if (error) return refuse(data, explain(error));
  }
  redirect(303, `/o/${params.slug}/receipts`);
}

export async function markPaid({ request, locals }: Event) {
  const data = await request.formData();
  const reference = field(data, "reference");
  if (reference.length > 60) return refuse(data, "Keep the reference under 60 characters.");
  const { error } = await locals.supabase.rpc("mark_paid", {
    p_org: field(data, "org"),
    p_receipts: data.getAll("receipt").map(String),
    p_reference: reference,
  });
  return finish(data, error);
}

export async function giveAdvance({ request, locals }: Event) {
  const data = await request.formData();
  const amount = parseRupees(data.get("amount"));
  if (!amount) return refuse(data, "Enter how much you sent.");
  const { error } = await locals.supabase.rpc("give_advance", {
    p_org: field(data, "org"),
    p_user: field(data, "person"),
    p_amount: amount,
  });
  return finish(data, error);
}

export async function raiseBudget({ request, locals }: Event) {
  const data = await request.formData();
  const amount = parseRupees(data.get("amount"));
  if (!amount) return refuse(data, "Enter how much to add.");
  const { error } = await locals.supabase.rpc("raise_budget", { p_org: field(data, "org"), p_amount: amount });
  return finish(data, error);
}

export async function setVisibility({ request, locals }: Event) {
  const data = await request.formData();
  const { error } = await locals.supabase.rpc("set_visibility", {
    p_org: field(data, "org"),
    p_visibility: data.get("visibility") === "public" ? "public" : "invite",
  });
  return finish(data, error);
}

export async function answerJoinRequest({ request, locals }: Event) {
  const data = await request.formData();
  const { error } = await locals.supabase.rpc("answer_join_request", {
    p_org: field(data, "org"),
    p_user: field(data, "person"),
    p_accept: data.get("answer") === "yes",
  });
  return finish(data, error);
}

export async function answerDonation({ request, locals }: Event) {
  const data = await request.formData();
  const { error } = await locals.supabase.rpc("answer_donation", {
    p_donation: field(data, "donation"),
    p_received: data.get("answer") === "yes",
  });
  return finish(data, error);
}

/** The browser has already put the file in storage. `path` is empty when fixing a receipt keeps its file. */
export async function submitReceipt({ request, locals, params }: Event) {
  const data = await request.formData();
  const amount = parseRupees(data.get("amount"));
  const title = field(data, "title");
  if (!amount) return refuse(data, "Enter how much you spent.");
  if (!title) return refuse(data, "Say what it was for.");
  if (title.length > 120) return refuse(data, "Keep what it was for under 120 characters.");
  const fix = field(data, "fix");
  const { data: id, error } = await locals.supabase.rpc("submit_receipt", {
    p_org: field(data, "org"),
    p_amount: amount,
    p_title: title,
    // The generated types miss that these can be null.
    p_date: (field(data, "date") || null) as string,
    p_file_path: (field(data, "path") || null) as string,
    p_fix: fix || undefined,
  });
  if (error) return refuse(data, explain(error));
  redirect(303, `/o/${encodeURIComponent(params.slug)}/receipts/${id}`);
}
