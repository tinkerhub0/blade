"use server";

import { redirect } from "next/navigation";
import type { FormState } from "@/components/form";
import { explain } from "@/lib/errors";
import { parseRupees } from "@/lib/money";
import { createClient } from "@/lib/supabase/server";

export async function createOrg(_: FormState, form: FormData): Promise<FormState> {
  const name = String(form.get("name") ?? "").trim();
  const budget = parseRupees(form.get("budget"));
  if (name.length < 2) return { error: "Give it a name." };
  if (name.length > 60) return { error: "Keep the name under 60 characters." };
  if (!budget) return { error: "Set a starting budget above ₹0." };

  const supabase = await createClient();
  const { data: slug, error } = await supabase.rpc("create_org", {
    p_name: name,
    p_budget: budget,
    p_visibility: form.get("visibility") === "public" ? "public" : "invite",
  });
  if (error) return { error: explain(error) };
  redirect(`/o/${slug}`);
}
