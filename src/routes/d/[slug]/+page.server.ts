import { error } from "@sveltejs/kit";
import QRCode from "qrcode";
import { explain } from "#lib/errors.ts";
import { parseRupees, rupees } from "#lib/money.ts";
import { getLedger, getOrg } from "#lib/server/data.ts";
import { answer, field, finish, refuse } from "#lib/server/forms.ts";
import { requireProfile } from "#lib/server/session.ts";
import { firstName } from "#lib/text.ts";
import type { Actions, PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ locals, params }) => {
  const org = await getOrg(locals, params.slug);
  if (!org || org.visibility !== "public") error(404, "Not found");
  const entries = await getLedger(locals, org.slug);
  const owner = firstName(org.owner_name);
  return {
    title: `Chip in for ${org.name} · Blade`,
    description: `See every transaction in the ${org.name} budget, and donate to it.`,
    org,
    entries,
    setLabel: org.raised ? `${rupees(org.budget_set)} set by ${owner}` : `${rupees(org.budget_set)} starting budget`,
  };
};

export const actions: Actions = {
  async donate({ request, locals, params }) {
    const data = await request.formData();
    const amount = parseRupees(data.get("amount"));
    if (!amount) return refuse(data, "Enter an amount above ₹0.");
    const name = field(data, "name");
    const message = field(data, "message");
    if (name.length > 60) return refuse(data, "Keep your name under 60 characters.");
    if (message.length > 200) return refuse(data, "Keep your message under 200 characters.");

    const { data: rows, error } = await locals.supabase.rpc("donate", {
      p_slug: params.slug,
      p_amount: amount,
      p_name: name,
      p_message: message,
    });
    if (error) return refuse(data, explain(error));

    const { upi_id: upiId, owner_name: owner, reference } = rows[0];
    // UPI apps want %20 for spaces and a plain @, so URLSearchParams won't do.
    const link =
      `upi://pay?pa=${upiId}&pn=${encodeURIComponent(owner)}` +
      `&am=${(amount / 100).toFixed(2)}&cu=INR&tn=${encodeURIComponent(`Blade ${reference}`)}`;
    // An SVG needs no canvas or image library, so it draws the same on any server.
    const svg = await QRCode.toString(link, { type: "svg", margin: 0, color: { dark: "#1d1b2e", light: "#ffffff" } });
    const qr = `data:image/svg+xml,${encodeURIComponent(svg)}`;
    return answer(data, { ok: Date.now(), pay: { amount, upiId, owner, reference, link, qr } });
  },

  async ask({ request, locals, params }) {
    const data = await request.formData();
    await requireProfile(locals, `/d/${encodeURIComponent(params.slug)}`);
    const { error } = await locals.supabase.rpc("request_to_join", { p_slug: params.slug });
    return finish(data, error);
  },
};
