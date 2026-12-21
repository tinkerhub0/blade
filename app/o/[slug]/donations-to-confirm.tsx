"use client";

import { answerDonation } from "@/app/o/actions";
import { FormMessage, useForm, type FormAction } from "@/components/form";
import { outlineStrong, primary } from "@/components/ui";
import { rupees } from "@/lib/money";
import { shortDate } from "@/lib/text";

export type Donation = {
  id: string;
  amount: number;
  donor_name: string | null;
  message: string | null;
  reference: string;
  created_at: string;
};

export function DonationsToConfirm({
  donations,
  action = answerDonation,
}: {
  donations: Donation[];
  action?: FormAction;
}) {
  return (
    <section className="mt-4 rounded-[16px] border border-line bg-white">
      <div className="px-5 pt-4 pb-3">
        <h2 className="text-[18px] leading-[25px] font-semibold">Did these donations arrive?</h2>
        <p className="text-[15px] leading-[21px] text-muted">
          Check your bank app for the code in the payment note. The budget goes up once you confirm.
        </p>
      </div>
      <ul>
        {donations.map((donation) => (
          <DonationRow key={donation.id} donation={donation} action={action} />
        ))}
      </ul>
    </section>
  );
}

function DonationRow({ donation, action }: { donation: Donation; action: FormAction }) {
  const { state, pending, form } = useForm(action);
  const button = "h-10 rounded-[10px] px-4 text-[15px]";
  return (
    <li className="border-t border-line px-5 py-3">
      <form {...form} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <input type="hidden" name="donation" value={donation.id} />
        <div className="min-w-0">
          <p className="text-[16px] leading-[22px] font-medium">
            {rupees(donation.amount)} from {donation.donor_name ?? "someone anonymous"}
          </p>
          <p className="text-[14.5px] leading-5 break-words text-muted">
            {shortDate(donation.created_at)} · note says Blade {donation.reference}
            {donation.message && ` · “${donation.message}”`}
          </p>
        </div>
        <div className="flex gap-2">
          <button name="answer" value="yes" disabled={pending} className={`${primary} ${button}`}>
            It arrived
          </button>
          <button name="answer" value="no" disabled={pending} className={`${outlineStrong} ${button}`}>
            It didn&rsquo;t
          </button>
        </div>
      </form>
      <FormMessage state={state} className="mt-2" />
    </li>
  );
}
