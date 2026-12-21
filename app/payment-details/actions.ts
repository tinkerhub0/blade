"use server";

import { redirect } from "next/navigation";
import type { FormState } from "@/components/form";
import { explain } from "@/lib/errors";
import { getUserId } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import { safeNext, withNext } from "@/lib/text";

const text = (form: FormData, key: string) => String(form.get(key) ?? "").trim();

export async function savePaymentDetails(_: FormState, form: FormData): Promise<FormState> {
  const next = safeNext(form.get("next"));
  const userId = await getUserId();
  if (!userId) redirect(withNext("/login", withNext("/payment-details", next)));

  const name = text(form, "name").replace(/\s+/g, " ");
  if (!name) return { error: "Add your name, so people know whose receipts they're looking at." };
  if (name.length > 60) return { error: "Keep your name under 60 characters." };

  const later = form.get("intent") === "later";
  const method = form.get("method") === "bank" ? ("bank" as const) : ("upi" as const);
  const upi = { upi_id: text(form, "upi_id") };
  const bank = {
    account_name: text(form, "account_name"),
    account_number: text(form, "account_number").replace(/[\s-]/g, ""),
    ifsc: text(form, "ifsc").toUpperCase(),
  };

  if (!later && method === "upi" && !/^[\w.-]{2,100}@[A-Za-z0-9.-]{2,64}$/.test(upi.upi_id)) {
    return { error: "That UPI ID doesn't look right. It should look like name@bank." };
  }
  if (!later && method === "bank") {
    if (!bank.account_name) return { error: "Add the name on the account." };
    if (!/^\d{6,18}$/.test(bank.account_number)) return { error: "Account numbers are 6 to 18 digits." };
    if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(bank.ifsc)) {
      return { error: "That IFSC doesn't look right. It's 11 characters, like SBIN0001234." };
    }
  }

  const supabase = await createClient();
  const profile = await supabase.from("profiles").upsert({ id: userId, name });
  if (profile.error) return { error: explain(profile.error) };

  if (!later) {
    const saved = await supabase
      .from("payment_details")
      .upsert({ user_id: userId, method, ...(method === "upi" ? upi : bank), updated_at: new Date().toISOString() });
    if (saved.error) return { error: explain(saved.error) };
  }

  redirect(next);
}
