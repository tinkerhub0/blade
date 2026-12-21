"use client";

import { reviewReceipt } from "@/app/o/actions";
import { rupees } from "@/lib/money";
import { FormMessage, useForm, type FormAction } from "./form";
import { inputForm, outlineStrong, primary } from "./ui";

export function ReviewForm({
  slug,
  receiptId,
  person,
  amount,
  action = reviewReceipt,
}: {
  slug: string;
  receiptId: string;
  /** First name of whoever sent it, or null when it's your own. */
  person: string | null;
  amount: number;
  action?: FormAction;
}) {
  const { state, pending, form } = useForm(action);
  return (
    <form {...form} className="mt-[21px]">
      <input type="hidden" name="slug" value={slug} />
      <input type="hidden" name="receipt" value={receiptId} />
      <label htmlFor="note" className="block text-[16px] font-medium">
        Note to {person ?? "yourself"} (needed if you send it back)
      </label>
      <input
        id="note"
        name="note"
        maxLength={300}
        autoComplete="off"
        // Enter would press the first button, and approving someone because you were typing a note is a bad surprise.
        onKeyDown={(event) => event.key === "Enter" && event.preventDefault()}
        placeholder="e.g. The total is cut off, can you retake it?"
        className={`${inputForm} mt-[5px] h-12 px-[14px] text-[16px]`}
      />
      <FormMessage state={state} className="mt-3" />
      <div className="mt-[14px] flex gap-[10px]">
        <button
          name="decision"
          value="approve"
          disabled={pending}
          className={`${primary} h-[52px] flex-[284] rounded-[12px] text-[17px] font-bold`}
        >
          Approve {rupees(amount)}
        </button>
        <button
          name="decision"
          value="send_back"
          disabled={pending}
          className={`${outlineStrong} h-[52px] flex-[172] rounded-[12px] text-[17px] text-muted`}
        >
          Send back
        </button>
      </div>
    </form>
  );
}
