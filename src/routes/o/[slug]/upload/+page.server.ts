import { getMembers, getReceipt, getReceiptUrl, requireMember } from "#lib/server/data.ts";
import { submitReceipt } from "#lib/server/org-actions.ts";
import { groupDigits } from "#lib/money.ts";
import { firstName, today } from "#lib/text.ts";
import type { Actions, PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ locals, params, url }) => {
  const { org, profile } = await requireMember(locals, params.slug);
  const fix = url.searchParams.get("fix");
  const [members, sentBack] = await Promise.all([
    getMembers(locals, org.id),
    fix ? getReceipt(locals, org.id, fix) : null,
  ]);
  const fixing = sentBack?.status === "sent_back" && sentBack.user_id === profile.id ? sentBack : null;

  return {
    title: `Upload a receipt · ${org.name}`,
    upload: {
      org: { id: org.id, slug: org.slug, name: org.name, isPublic: org.visibility === "public" },
      userId: profile.id,
      reviewer: org.is_owner ? null : firstName(org.owner_name),
      holding: members.find((member) => member.user_id === profile.id)?.holding ?? 0,
      today: today(),
      fixing: fixing && {
        id: fixing.id,
        amount: groupDigits((fixing.amount / 100).toFixed(fixing.amount % 100 ? 2 : 0)),
        title: fixing.title,
        date: fixing.receipt_date ?? "",
        note: fixing.review_note ?? "",
        isPdf: fixing.file_path.endsWith(".pdf"),
        url: await getReceiptUrl(locals, fixing.file_path),
      },
    },
  };
};

export const actions: Actions = { submit: submitReceipt };
