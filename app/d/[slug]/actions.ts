"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import QRCode from "qrcode";
import type { FormState } from "@/components/form";
import { explain } from "@/lib/errors";
import { parseRupees } from "@/lib/money";
import { requireProfile } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";

export type DonationState = FormState & {
  pay?: { amount: number; upiId: string; owner: string; reference: string; link: string; qr: string };
};

export async function donate(_: DonationState, form: FormData): Promise<DonationState> {
  const amount = parseRupees(form.get("amount"));
  if (!amount) return { error: "Enter an amount above ₹0." };
  const name = String(form.get("name") ?? "").trim();
  const message = String(form.get("message") ?? "").trim();
  if (name.length > 60) return { error: "Keep your name under 60 characters." };
  if (message.length > 200) return { error: "Keep your message under 200 characters." };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("donate", {
    p_slug: String(form.get("slug") ?? ""),
    p_amount: amount,
    p_name: name,
    p_message: message,
  });
  if (error) return { error: explain(error) };

  const { upi_id: upiId, owner_name: owner, reference } = data[0];
  // UPI apps want %20 for spaces and a plain @, so URLSearchParams won't do.
  const link =
    `upi://pay?pa=${upiId}&pn=${encodeURIComponent(owner)}` +
    `&am=${(amount / 100).toFixed(2)}&cu=INR&tn=${encodeURIComponent(`Blade ${reference}`)}`;
  const qr = await QRCode.toDataURL(link, { margin: 0, width: 440, color: { dark: "#1d1b2e", light: "#ffffff" } });
  return { ok: Date.now(), pay: { amount, upiId, owner, reference, link, qr } };
}

export async function askToJoin(_: FormState, form: FormData): Promise<FormState> {
  const slug = String(form.get("slug") ?? "");
  await requireProfile(`/d/${encodeURIComponent(slug)}`);
  const supabase = await createClient();
  const { error } = await supabase.rpc("request_to_join", { p_slug: slug });
  if (error) return { error: explain(error) };
  refresh();
  return {};
}

export async function acceptInvite(_: FormState, form: FormData): Promise<FormState> {
  const token = String(form.get("token") ?? "");
  await requireProfile(`/join/${encodeURIComponent(token)}`);
  const supabase = await createClient();
  const { data: slug, error } = await supabase.rpc("accept_invite", { p_token: token });
  if (error) return { error: explain(error) };
  redirect(`/o/${slug}`);
}
