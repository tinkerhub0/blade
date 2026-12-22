import { error } from "@sveltejs/kit";
import { getMembers, getPendingReceipts, getReceipt, getReceiptUrl, requireMember } from "#lib/server/data.ts";
import { reviewReceipt } from "#lib/server/org-actions.ts";
import type { Actions, PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ locals, params }) => {
  const { org, profile } = await requireMember(locals, params.slug);
  const receipt = await getReceipt(locals, org.id, params.id);
  if (!receipt) error(404, "Not found");

  const reviewing = org.is_owner && receipt.status === "pending";
  const [url, members, pending] = await Promise.all([
    getReceiptUrl(locals, receipt.file_path),
    getMembers(locals, org.id),
    reviewing ? getPendingReceipts(locals, org.id) : null,
  ]);
  return {
    title: `Receipt · ${org.name}`,
    org,
    userId: profile.id,
    receipt,
    url,
    holding: members.find((member) => member.user_id === receipt.user_id)?.holding ?? 0,
    pending,
  };
};

export const actions: Actions = { review: reviewReceipt };
