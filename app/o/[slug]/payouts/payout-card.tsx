"use client";

import Link from "next/link";
import { markPaid } from "@/app/o/actions";
import { CopyButton } from "@/components/copy-button";
import { FormMessage, useForm, type FormAction } from "@/components/form";
import { inputForm, outlineStrong, primary } from "@/components/ui";
import { rupees } from "@/lib/money";
import type { Database } from "@/lib/supabase/database.types";
import { firstName, shortDate } from "@/lib/text";

export type Details = Database["public"]["Tables"]["payment_details"]["Row"];

export function PayoutCard({
  base,
  orgId,
  name,
  total,
  receipts,
  details,
  action = markPaid,
}: {
  base: string;
  orgId: string;
  name: string;
  total: number;
  receipts: { id: string; title: string; owed: number; approved: string }[];
  details: Details | null;
  action?: FormAction;
}) {
  const { state, pending, form } = useForm(action);
  const upi = details?.method === "upi";

  return (
    <div className="grid gap-8 rounded-[20px] border border-line bg-white p-5 sm:px-8 sm:pt-[31px] sm:pb-8 lg:grid-cols-2">
      <div className="flex flex-col">
        <h2 className="text-[17px] leading-6 text-muted">You owe {name}</h2>
        <p className="figure mt-px text-[56px] sm:text-[72px]">{rupees(total)}</p>
        <ul className="mt-8 border-t border-line lg:mt-auto">
          {receipts.map((receipt) => (
            <li
              key={receipt.id}
              className="flex items-center justify-between gap-4 pt-4 not-last:border-b not-last:border-line not-last:pb-4"
            >
              <span className="min-w-0">
                <span className="block truncate text-[16.5px] leading-6 font-semibold">
                  {receipt.title}
                  {receipts.length > 1 && `, ${rupees(receipt.owed)}`}
                </span>
                <span className="block text-[15px] leading-[22px] text-muted">Approved {shortDate(receipt.approved)}</span>
              </span>
              <Link href={`${base}/receipts/${receipt.id}`} className="link shrink-0 text-[16px] font-medium">
                See receipt
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <form {...form}>
        <input type="hidden" name="org" value={orgId} />
        {receipts.map((receipt) => (
          <input key={receipt.id} type="hidden" name="receipt" value={receipt.id} />
        ))}

        <div className="rounded-[16px] border border-outline px-[18px] py-[14px]">
          {!details ? (
            <p className="py-1 text-[16px] leading-6">
              {firstName(name)} hasn&rsquo;t added payment details yet. Ask them to add a UPI ID or bank account in Blade.
            </p>
          ) : upi ? (
            <Detail label="UPI ID, from their profile" value={details.upi_id!} />
          ) : (
            <div className="space-y-3">
              <Detail label="Name on the account" value={details.account_name!} />
              <Detail label="Account number" value={details.account_number!} />
              <Detail label="IFSC" value={details.ifsc!} />
            </div>
          )}
        </div>

        <label htmlFor={`reference-${receipts[0].id}`} className="mt-[15.5px] block text-[16px] font-medium">
          {upi || !details ? "UPI reference (optional)" : "Transfer reference (optional)"}
        </label>
        <input
          id={`reference-${receipts[0].id}`}
          name="reference"
          maxLength={60}
          autoComplete="off"
          placeholder={upi || !details ? "12-digit number from your UPI app" : "From your bank app"}
          className={`${inputForm} mt-[5px] h-12 px-[14px] text-[16px]`}
        />
        <FormMessage state={state} className="mt-3" />
        <button disabled={pending} className={`${primary} mt-4 h-[52px] w-full rounded-[12px] text-[17px] font-bold`}>
          Mark {rupees(total)} as paid
        </button>
      </form>
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="min-w-0">
        <span className="block text-[14px] leading-5 text-muted">{label}</span>
        <span className="block text-[17.5px] leading-6 font-semibold break-all">{value}</span>
      </span>
      <CopyButton text={value} className={`${outlineStrong} h-11 min-w-[73px] shrink-0 rounded-[10px] px-3 text-[16px]`}>
        Copy
      </CopyButton>
    </div>
  );
}
