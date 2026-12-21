"use client";

import { useSearchParams } from "next/navigation";
import { useRef, useState, type SubmitEvent } from "react";
import { ReceiptFields } from "@/app/o/[slug]/upload/receipt-fields";
import { compact, outlineStrong } from "@/components/ui";
import { groupDigits, parseRupees } from "@/lib/money";
import { firstName, today } from "@/lib/text";
import { readMembers, samples, type Slip as SlipText, type State } from "../data";
import { useDemo } from "../demo";
import { Slip, SmallSlip } from "../slip";

const typed = (paise: number) => groupDigits(String(paise / 100));

export default function DemoUploadPage() {
  const { state, me } = useDemo();
  const id = useSearchParams().get("fix");
  const fixing = state.receipts.find(
    (receipt) => receipt.id === id && receipt.user_id === me && receipt.status === "sent_back",
  );
  return <UploadScreen key={fixing?.id ?? me} fixing={fixing} />;
}

function UploadScreen({ fixing }: { fixing?: State["receipts"][number] }) {
  const { state, org, me, send } = useDemo();
  const [picked, setPicked] = useState<{ slip: SlipText; amount: number } | undefined>(fixing);
  const [amount, setAmount] = useState(fixing ? typed(fixing.amount) : "");
  const [title, setTitle] = useState(fixing?.title ?? "");
  const [date, setDate] = useState(today);
  const [error, setError] = useState<string>();
  const dateRef = useRef<HTMLInputElement>(null);

  function pick(sample: (typeof samples)[number]) {
    setPicked({ slip: sample, amount: sample.amount });
    setAmount(typed(sample.amount));
    setTitle(sample.title);
    setError(undefined);
  }

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    // Phones don't ask for the date, so don't record one nobody saw.
    const askedForDate = dateRef.current?.offsetParent != null;
    setError(
      send({
        title,
        amount: parseRupees(amount),
        date: askedForDate ? date : null,
        slip: picked?.slip ?? null,
        printed: picked?.amount ?? 0,
        fix: fixing?.id ?? null,
      }),
    );
  }

  return (
    <>
      <h1 className="display pt-7 text-[32px] leading-10 sm:text-[34px] lg:pt-9">
        {fixing ? "Fix your receipt" : "Upload a receipt"}
      </h1>
      <form
        onSubmit={submit}
        noValidate
        className="mt-6 flex flex-col sm:mt-7 sm:gap-8 lg:grid lg:grid-cols-[463.5fr_464fr]"
      >
        <div className="flex flex-col items-center justify-center rounded-[20px] border-2 border-dashed border-field bg-white px-4 py-8 sm:mt-[3.5px] sm:min-h-[552.5px] sm:px-6">
          {picked ? (
            <>
              <Slip slip={picked.slip} amount={picked.amount} />
              {!fixing && (
                <button
                  type="button"
                  onClick={() => setPicked(undefined)}
                  className={`${outlineStrong} ${compact} mt-6`}
                >
                  Pick another
                </button>
              )}
            </>
          ) : (
            <>
              <h2 className="text-[20px] leading-7 font-semibold sm:text-[22px]">Pick a receipt to send</h2>
              <div className="mt-6 grid w-full grid-cols-3 gap-3 sm:gap-4">
                {samples.map((sample) => (
                  <button
                    key={sample.title}
                    type="button"
                    onClick={() => pick(sample)}
                    className="rounded-[6px] transition-transform hover:-translate-y-1"
                  >
                    <SmallSlip slip={sample} amount={sample.amount} />
                  </button>
                ))}
              </div>
            </>
          )}
          <p className="mt-6 max-w-[340px] text-center text-[15px] leading-[21px] text-muted">
            In Blade you&rsquo;d take a photo or add a PDF, and type the amount yourself.
          </p>
        </div>
        <ReceiptFields
          org={{ name: org.name, isPublic: true }}
          reviewer={org.is_owner ? null : firstName(org.owner_name)}
          holding={readMembers(state).find((member) => member.user_id === me)!.holding}
          today={today()}
          note={fixing?.review_note ?? undefined}
          amount={amount}
          setAmount={setAmount}
          title={title}
          setTitle={setTitle}
          date={date}
          setDate={setDate}
          dateRef={dateRef}
          error={error}
          pending={false}
        />
      </form>
    </>
  );
}
