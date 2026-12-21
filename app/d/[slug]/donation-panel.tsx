"use client";

import { startTransition, useActionState, useState, type SubmitEvent } from "react";
import { Bar } from "@/components/bar";
import { CopyButton } from "@/components/copy-button";
import { FormMessage, keepPage } from "@/components/form";
import { boxedMoney, MoneyInput } from "@/components/money-input";
import { dark, input, label, outlineStrong } from "@/components/ui";
import { groupDigits, parseRupees, rupees } from "@/lib/money";
import { count, firstName } from "@/lib/text";
import { donate, type DonationState } from "./actions";

const presets = [100, 250, 500, 1000];

export function DonationPanel({
  slug,
  name,
  owner,
  takesUpi,
  set,
  setLabel,
  donated,
  donors,
  action = donate,
  Pay = PayNow,
}: {
  slug: string;
  name: string;
  owner: string;
  takesUpi: boolean;
  set: number;
  setLabel: string;
  donated: number;
  donors: number;
  action?: (state: DonationState, form: FormData) => Promise<DonationState>;
  /** What to show once the donation is recorded and there's money to send. */
  Pay?: (props: PayProps) => React.ReactNode;
}) {
  const [amount, setAmount] = useState(takesUpi ? "500" : "");
  const [sent, send] = useActionState<DonationState, FormData>(action, {});
  const [state, dispatch, pending] = useActionState<DonationState, FormData>(keepPage(action), sent);
  const [again, setAgain] = useState<number>();
  const paise = parseRupees(amount) ?? 0;
  const pay = state.pay && state.ok !== again ? state.pay : null;

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const data = new FormData(event.currentTarget);
    startTransition(() => dispatch(data));
  }

  const legend: [string, string][] = [["bg-ink", setLabel]];
  if (donated > 0) legend.push(["bg-white", `${rupees(donated)} from ${count(donors, "donor")}`]);
  if (paise > 0) legend.push(["bg-gold", "You"]);

  return (
    <div className="mt-10 grid gap-12 lg:mt-[69px] lg:grid-cols-[538px_538px] lg:justify-between">
      <div>
        <h1 className="figure -ml-[2px] text-[54px] leading-[0.925] tracking-[-0.038em] break-words sm:text-[88.5px]">
          Chip in for {name}
        </h1>
        <p className="mt-6 max-w-[450px] text-[18px] leading-[29px]">
          Your donation goes to {owner}, who runs the event, and is added to its budget.
        </p>
        <p className="mt-[37px] flex flex-wrap items-baseline gap-x-3">
          <span className="figure text-[48px]">{rupees(set + donated + paise)}</span>
          <span className="text-[18px]">{paise > 0 ? `budget with your ${rupees(paise)}` : "budget so far"}</span>
        </p>
        <div className="mt-[13px]">
          <Bar
            size="md"
            label={legend.map(([, text]) => text).join(", ")}
            segments={[
              { value: set, className: "bg-ink" },
              { value: donated, className: "bg-white" },
              { value: paise, className: "bg-gold" },
            ]}
          />
        </div>
        <ul className="mt-[14px] flex flex-wrap gap-x-6 gap-y-2 text-[17px]">
          {legend.map(([swatch, text]) => (
            <li key={swatch} className="flex items-center gap-2">
              <span className={`size-[14px] rounded-[4px] ${swatch}`} />
              {text}
            </li>
          ))}
        </ul>
      </div>

      <div className="self-start rounded-[24px] bg-white p-5 text-ink sm:p-9">
        {!takesUpi ? (
          <div className="py-8 text-center">
            <p className="text-[21px] font-semibold">Donations aren&rsquo;t open yet</p>
            <p className="mt-2 text-[16px] text-muted">
              {firstName(owner)} hasn&rsquo;t added a UPI ID, so there&rsquo;s nowhere to send the money.
            </p>
          </div>
        ) : pay ? (
          <Pay pay={pay} onAgain={() => setAgain(state.ok)} />
        ) : (
          <form action={send} onSubmit={submit}>
            <input type="hidden" name="slug" value={slug} />
            <div role="group" aria-label="Pick an amount" className="grid grid-cols-4 gap-2">
              {presets.map((preset) => {
                const picked = paise === preset * 100;
                return (
                  <button
                    key={preset}
                    type="button"
                    aria-pressed={picked}
                    onClick={() => setAmount(groupDigits(String(preset)))}
                    className={`h-12 rounded-[12px] text-[16px] font-semibold sm:text-[17px] ${
                      picked
                        ? "border-2 border-crimson bg-blush text-wine"
                        : "border border-outline hover:border-field"
                    }`}
                  >
                    {rupees(preset * 100)}
                  </button>
                );
              })}
            </div>

            <label htmlFor="amount" className={`${label} mt-5`}>
              Amount
            </label>
            <div className="mt-[6px]">
              <MoneyInput
                id="amount"
                name="amount"
                value={amount}
                onChange={setAmount}
                look={`${boxedMoney} h-[80px] text-[48px]`}
              />
            </div>
            <label htmlFor="name" className={`${label} mt-5`}>
              Your name
            </label>
            <input
              id="name"
              name="name"
              maxLength={60}
              autoComplete="name"
              placeholder="Leave empty to stay anonymous"
              className={`${input} mt-[6px] h-[50px] rounded-[12px] px-4 text-[17px]`}
            />
            <label htmlFor="message" className={`${label} mt-5`}>
              Message (optional)
            </label>
            <input
              id="message"
              name="message"
              maxLength={200}
              autoComplete="off"
              className={`${input} mt-[6px] h-[50px] rounded-[12px] px-4 text-[17px]`}
            />
            <FormMessage state={state} className="mt-3" />
            <button disabled={pending} className={`${dark} mt-5 h-14 w-full rounded-[14px] text-[18px] font-bold`}>
              {paise > 0 ? `Donate ${rupees(paise)}` : "Donate"}
            </button>
            <p className="mt-[19px] text-[15px] leading-[22px] text-muted">
              Opens your UPI app. The budget goes up once {firstName(owner)} confirms the money arrived. Your name and
              message show in the public list.
            </p>
          </form>
        )}
      </div>
    </div>
  );
}

export type PayProps = { pay: NonNullable<DonationState["pay"]>; onAgain: () => void };

function PayNow({ pay, onAgain }: PayProps) {
  return (
    <div className="text-center" role="status">
      <h2 className="display text-[26px] leading-8">
        Pay {firstName(pay.owner)} {rupees(pay.amount)}
      </h2>
      <p className="mt-2 text-[16px] leading-6 text-muted">
        <span className="max-lg:hidden">Scan this with any UPI app on your phone.</span>
        <span className="lg:hidden">Open your UPI app, or scan this from another phone.</span>
      </p>
      <a
        href={pay.link}
        className={`${dark} mt-5 h-14 w-full rounded-[14px] text-[18px] font-bold lg:hidden`}
      >
        Open UPI app
      </a>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={pay.qr} alt={`UPI QR code to pay ${pay.upiId}`} className="mx-auto mt-6 size-[220px]" />
      <div className="mt-6 flex items-center justify-between gap-3 rounded-[16px] border border-outline px-[18px] py-[13px] text-left">
        <span className="min-w-0">
          <span className="block text-[14px] leading-5 text-muted">UPI ID</span>
          <span className="block text-[17px] leading-6 font-semibold break-all">{pay.upiId}</span>
        </span>
        <CopyButton text={pay.upiId} className={`${outlineStrong} h-11 min-w-[73px] rounded-[10px] px-3 text-[16px]`}>
          Copy
        </CopyButton>
      </div>
      <p className="mt-4 text-[15px] leading-[22px] text-muted">
        Keep the note as <strong className="font-semibold text-ink">Blade {pay.reference}</strong> so{" "}
        {firstName(pay.owner)} can tell it&rsquo;s yours. It joins the budget once they confirm it arrived.
      </p>
      <button type="button" onClick={onAgain} className="link mt-4 text-[16px] font-semibold">
        Donate again
      </button>
    </div>
  );
}
