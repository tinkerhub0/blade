import type { Ref } from "react";
import { FormMessage } from "@/components/form";
import { MoneyInput } from "@/components/money-input";
import { inputForm, primary } from "@/components/ui";
import { parseRupees, rupees } from "@/lib/money";

/** The numbers that go with a receipt, and the button that sends it. */
export function ReceiptFields({
  org,
  reviewer,
  holding,
  today,
  note,
  amount,
  setAmount,
  title,
  setTitle,
  date,
  setDate,
  dateRef,
  error,
  pending,
}: {
  org: { name: string; isPublic: boolean };
  /** First name of the owner who'll review it, or null when that's you. */
  reviewer: string | null;
  holding: number;
  today: string;
  /** Why it was sent back, if it was. */
  note?: string;
  amount: string;
  setAmount: (value: string) => void;
  title: string;
  setTitle: (value: string) => void;
  date: string;
  setDate: (value: string) => void;
  dateRef?: Ref<HTMLInputElement>;
  error?: string;
  pending: boolean;
}) {
  const paise = parseRupees(amount) ?? 0;
  const fromAdvance = Math.min(holding, paise);

  return (
    <div className="flex flex-col max-sm:flex-1 max-sm:pt-5 sm:pt-[1.5px]">
      {note && (
        <p className="mb-4 rounded-[14px] bg-amber px-4 py-3 text-[16px] leading-snug break-words text-amber-ink">
          Sent back: “{note}”
        </p>
      )}
      <label htmlFor="amount" className="block text-[16px] leading-[26px] font-medium">
        <span className="sm:hidden">Amount spent</span>
        <span className="max-sm:hidden">How much did you spend?</span>
      </label>
      <MoneyInput
        id="amount"
        name="amount"
        value={amount}
        onChange={setAmount}
        look="figure max-sm:h-[64px] max-sm:pb-1 max-sm:border-b-2 max-sm:border-ink max-sm:text-[56px] sm:mt-[5px] sm:h-[84px] sm:rounded-[16px] sm:border sm:border-field sm:bg-white sm:px-5 sm:text-[50px] sm:tracking-[-0.03em] sm:has-focus:ring-2 sm:has-focus:ring-ink/15"
      />

      <label htmlFor="title" className="mt-[14px] block text-[16px] leading-[26px] font-medium sm:mt-[18.5px]">
        What was it for?
      </label>
      <input
        id="title"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        maxLength={120}
        autoComplete="off"
        placeholder="Lanyards for volunteers"
        className={`${inputForm} mt-[3px] h-[50px] px-[14px] text-[17px] sm:mt-[5.5px] sm:px-4`}
      />

      <div className="max-sm:hidden">
        <label htmlFor="date" className="mt-[18.5px] block text-[16px] leading-[26px] font-medium">
          Date on the receipt
        </label>
        <input
          ref={dateRef}
          id="date"
          type="date"
          max={today}
          value={date}
          onChange={(event) => setDate(event.target.value)}
          className={`${inputForm} mt-[5px] h-[50px] px-4 text-[17px]`}
        />
      </div>

      <dl className="mt-4 rounded-[16px] bg-mist px-4 sm:mt-[21px] sm:px-5 sm:py-1 [&>div]:flex [&>div]:min-h-[47.5px] [&>div]:items-center [&>div]:justify-between [&>div]:gap-4 [&>div]:text-[16px] sm:[&>div]:min-h-[48.5px] [&>div+div]:border-t [&>div+div]:border-outline">
        {holding > 0 && (
          <div>
            <dt>From your {rupees(holding)} advance</dt>
            <dd className="font-semibold">{rupees(fromAdvance)}</dd>
          </div>
        )}
        <div>
          <dt>{reviewer ? "Paid back to you" : "Taken off the budget"}</dt>
          <dd className="font-semibold">{rupees(paise - fromAdvance)}</dd>
        </div>
      </dl>

      <div className="max-sm:mt-auto max-sm:pt-6 max-sm:pb-7">
        <FormMessage state={{ error }} className="mb-1 sm:mt-3 sm:-mb-1" />
        <button
          disabled={pending}
          className={`${primary} mt-3 h-14 w-full rounded-[14px] text-[18px] font-bold sm:mt-[20px] sm:h-[54px]`}
        >
          {pending ? (
            "Sending…"
          ) : !reviewer ? (
            "Add it to review"
          ) : (
            <>
              <span className="sm:hidden">Send for approval</span>
              <span className="max-sm:hidden">Send to {reviewer} for approval</span>
            </>
          )}
        </button>
        <p className="mt-[9px] text-[14.5px] leading-5 text-muted max-sm:text-center sm:mt-5">
          {org.isPublic ? (
            <>
              <span className="sm:hidden">Entry is public. Receipt is members-only.</span>
              <span className="max-sm:hidden">Anyone can see the entry. Only members can open the receipt.</span>
            </>
          ) : (
            <>
              <span className="sm:hidden">Visible to everyone in {org.name}</span>
              <span className="max-sm:hidden">Everyone in {org.name} will be able to see this receipt.</span>
            </>
          )}
        </p>
      </div>
    </div>
  );
}
