import { getMembers, getPendingReceipts, getReceiptUrl, requireOwner } from "#lib/server/data.ts";
import { reviewReceipt } from "#lib/server/org-actions.ts";
import type { Actions, PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ locals, params }) => {
  const { org, profile } = await requireOwner(locals, params.slug);
  const pending = await getPendingReceipts(locals, org.id);
  const [receipt] = pending;
  if (!receipt) return { title: `Review receipts · ${org.name}`, org, userId: profile.id, pending, review: null };
  const [url, members] = await Promise.all([getReceiptUrl(locals, receipt.file_path), getMembers(locals, org.id)]);
  return {
    title: `Review receipts · ${org.name}`,
    org,
    userId: profile.id,
    pending,
    review: { receipt, url, holding: members.find((member) => member.user_id === receipt.user_id)?.holding ?? 0 },
  };
};

export const actions: Actions = { review: reviewReceipt };
