"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, useTransition, type SubmitEvent } from "react";
import { submitReceipt } from "@/app/o/actions";
import { FormMessage } from "@/components/form";
import { MoneyInput } from "@/components/money-input";
import { inputForm, primary } from "@/components/ui";
import { parseRupees, rupees } from "@/lib/money";
import { createClient } from "@/lib/supabase/client";
import { extensions, prepareFile } from "./prepare-file";

type Fixing = {
  id: string;
  amount: string;
  title: string;
  date: string;
  note: string;
  isPdf: boolean;
  url: string | null;
};

export function UploadForm({
  org,
  userId,
  reviewer,
  holding,
  today,
  fixing,
}: {
  org: { id: string; slug: string; name: string; isPublic: boolean };
  userId: string;
  /** First name of the owner who'll review it, or null when that's you. */
  reviewer: string | null;
  holding: number;
  today: string;
  fixing: Fixing | null;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [amount, setAmount] = useState(fixing?.amount ?? "");
  const [title, setTitle] = useState(fixing?.title ?? "");
  const [date, setDate] = useState(fixing ? fixing.date : today);
  const [error, setError] = useState<string>();
  const [dragging, setDragging] = useState(false);
  const [pending, startTransition] = useTransition();
  const dateRef = useRef<HTMLInputElement>(null);
  /** Where the current file already landed, so a retry doesn't upload it twice. */
  const uploaded = useRef<{ file: File; path: string } | null>(null);
  const fileId = useId();

  useEffect(() => () => void (preview && URL.revokeObjectURL(preview)), [preview]);

  function pick(picked: File | undefined) {
    if (!picked) return;
    if (!extensions[picked.type]) return setError("Use a photo (JPG, PNG or WebP) or a PDF.");
    if (picked.type === "application/pdf" && picked.size > 10 * 1024 * 1024) {
      return setError("That PDF is over 10 MB. Try a smaller one.");
    }
    setError(undefined);
    setFile(picked);
    setPreview(picked.type === "application/pdf" ? null : URL.createObjectURL(picked));
  }

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    if (!file && !fixing) return setError("Add your receipt first.");
    if (!parseRupees(amount)) return setError("Enter how much you spent.");
    if (!title.trim()) return setError("Say what it was for.");
    // Phones don't ask for the date, so don't record one nobody saw.
    const askedForDate = dateRef.current?.offsetParent != null;
    setError(undefined);

    startTransition(async () => {
      let path: string | null = null;
      if (file) {
        if (uploaded.current?.file !== file) {
          const ready = await prepareFile(file);
          const target = `${org.id}/${userId}/${crypto.randomUUID()}.${extensions[ready.type]}`;
          const { error: failed } = await createClient()
            .storage.from("receipts")
            .upload(target, ready, { contentType: ready.type });
          if (failed) {
            console.error("Upload failed", failed);
            startTransition(() => setError("The receipt didn't upload. Check your connection and try again."));
            return;
          }
          uploaded.current = { file, path: target };
        }
        path = uploaded.current.path;
      }
      const result = await submitReceipt({
        slug: org.slug,
        orgId: org.id,
        amount,
        title,
        date: (askedForDate ? date : fixing?.date) || null,
        path,
        fix: fixing?.id ?? null,
      });
      if (result?.error) startTransition(() => setError(result.error));
    });
  }

  const paise = parseRupees(amount) ?? 0;
  const fromAdvance = Math.min(holding, paise);
  const image = preview ?? (!file && fixing && !fixing.isPdf ? fixing.url : null);
  const pdf = file ? (preview ? null : file.name) : fixing?.isPdf ? "Your PDF" : null;
  const chosen = image !== null || pdf !== null;

  return (
    <form
      onSubmit={submit}
      noValidate
      className="flex flex-col max-sm:min-h-dvh sm:mt-7 sm:gap-8 lg:grid lg:grid-cols-[463.5fr_464fr]"
    >
      <div
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          pick(event.dataTransfer.files[0]);
        }}
        className={`relative flex flex-col items-center justify-center max-sm:-mx-5 max-sm:h-[300px] max-sm:bg-ink max-sm:text-white sm:mt-[3.5px] sm:h-[552.5px] sm:rounded-[20px] sm:border-2 sm:border-dashed sm:px-6 sm:pb-[14.5px] ${
          dragging ? "sm:border-crimson sm:bg-blush" : "sm:border-field sm:bg-white"
        }`}
      >
        <Link
          href={`/o/${org.slug}`}
          aria-label={`Back to ${org.name}`}
          className="absolute top-12 left-4 flex size-11 items-center justify-center rounded-full bg-white text-ink sm:hidden"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden>
            <path d="M4 4l12 12M16 4L4 16" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
          </svg>
        </Link>

        {image ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={image}
            alt="Your receipt"
            className="min-h-0 object-contain max-sm:mb-5 max-sm:max-h-[220px] max-sm:max-w-[210px] sm:max-h-[440px] sm:max-w-full"
          />
        ) : (
          <label htmlFor={fileId} className="flex cursor-pointer flex-col items-center text-center">
            <ReceiptIcon className="max-sm:h-[88px] max-sm:w-[66px]" />
            <span className="mt-4 text-[18px] leading-[30px] font-semibold break-all sm:mt-[27px] sm:text-[22px]">
              {pdf ?? "Add your receipt"}
            </span>
            {!pdf && (
              <span className="text-[14.5px] text-lilac sm:text-[16px] sm:text-muted">
                Photo or PDF. Make sure the total is readable.
              </span>
            )}
          </label>
        )}

        <input
          id={fileId}
          type="file"
          aria-label="Receipt photo or PDF"
          accept={Object.keys(extensions).join(",")}
          onChange={(event) => pick(event.target.files?.[0])}
          className="mt-[17px] max-w-full text-[15px] font-medium file:mr-[5px] file:cursor-pointer file:rounded-[3px] file:border file:border-[#767676] file:bg-[#efefef] file:px-[7px] file:py-px file:font-[Arial,sans-serif] file:text-[15px] file:leading-[18.5px] file:text-black hover:file:bg-[#e5e5e5] max-sm:sr-only sm:w-[330px]"
        />
        <label
          htmlFor={fileId}
          className={`cursor-pointer rounded-[12px] bg-white font-semibold text-ink sm:hidden ${
            chosen ? "absolute right-4 bottom-4 px-4 py-[11px] text-[15px]" : "mt-4 px-5 py-[10px] text-[16px]"
          }`}
        >
          {chosen ? "Retake" : "Take a photo or pick a file"}
        </label>
      </div>

      <div className="flex flex-col max-sm:flex-1 max-sm:pt-5 sm:pt-[1.5px]">
        {fixing?.note && (
          <p className="mb-4 rounded-[14px] bg-amber px-4 py-3 text-[16px] leading-snug break-words text-amber-ink">
            Sent back: “{fixing.note}”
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
    </form>
  );
}

function ReceiptIcon({ className }: { className: string }) {
  return (
    <svg width="96" height="128" viewBox="-2 -2 96 127.6" fill="none" aria-hidden className={className}>
      <path
        d="M0 0h92v123.6l-11.5-8.8-11.5 8.8-11.5-8.8-11.5 8.8-11.5-8.8-11.5 8.8-11.5-8.8L0 123.6z"
        fill="var(--color-blush)"
        stroke="var(--color-crimson)"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path
        d="M46 32v54M26 51.8L46 32l20 19.8"
        stroke="var(--color-crimson)"
        strokeWidth="7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
