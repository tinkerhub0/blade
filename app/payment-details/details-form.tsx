"use client";

import { useState } from "react";
import { FormMessage, useForm } from "@/components/form";
import { Segmented } from "@/components/segmented";
import { inputTall, label, primary, wide } from "@/components/ui";
import type { Database } from "@/lib/supabase/database.types";
import { savePaymentDetails } from "./actions";

type Details = Database["public"]["Tables"]["payment_details"]["Row"];

export function DetailsForm({ next, name, details }: { next: string; name: string; details: Details | null }) {
  const { state, pending, onSubmit } = useForm(savePaymentDetails);
  const [method, setMethod] = useState<Details["method"]>(details?.method ?? "upi");
  const field = `${inputTall} mt-[6px] h-[52px]`;

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="self-start rounded-[24px] border border-line bg-white p-6 sm:px-8 sm:pt-[31px] sm:pb-[36px]"
    >
      <input type="hidden" name="next" value={next} />
      <input type="hidden" name="method" value={method} />

      <label htmlFor="name" className={label}>
        Your name
      </label>
      <input id="name" name="name" autoComplete="name" maxLength={60} defaultValue={name} className={field} />

      <Segmented
        className="mt-[22px]"
        label="How you get paid"
        value={method}
        onChange={setMethod}
        options={[
          { value: "upi", label: "UPI" },
          { value: "bank", label: "Bank account" },
        ]}
      />

      <div hidden={method !== "upi"} className="mt-[23px]">
        <label htmlFor="upi_id" className={label}>
          UPI ID
        </label>
        <input
          id="upi_id"
          name="upi_id"
          inputMode="email"
          autoCapitalize="none"
          autoComplete="off"
          spellCheck={false}
          placeholder="name@bank"
          defaultValue={details?.upi_id ?? ""}
          className={field}
        />
        <p className="mt-[5px] text-[15px] leading-6 text-muted">You&rsquo;ll find it on your profile in any UPI app.</p>
      </div>

      <div hidden={method !== "bank"} className="mt-[21px] space-y-4">
        <div>
          <label htmlFor="account_name" className={label}>
            Name on the account
          </label>
          <input id="account_name" name="account_name" defaultValue={details?.account_name ?? ""} className={field} />
        </div>
        <div>
          <label htmlFor="account_number" className={label}>
            Account number
          </label>
          <input
            id="account_number"
            name="account_number"
            inputMode="numeric"
            autoComplete="off"
            defaultValue={details?.account_number ?? ""}
            className={field}
          />
        </div>
        <div>
          <label htmlFor="ifsc" className={label}>
            IFSC
          </label>
          <input
            id="ifsc"
            name="ifsc"
            autoCapitalize="characters"
            autoComplete="off"
            spellCheck={false}
            placeholder="SBIN0001234"
            defaultValue={details?.ifsc ?? ""}
            className={`${field} uppercase placeholder:normal-case`}
          />
        </div>
      </div>

      <FormMessage state={state} className="mt-4" />
      <button name="intent" value="save" disabled={pending} className={`${primary} ${wide} mt-5 font-bold`}>
        {next === "/dashboard" ? "Save and go to dashboard" : "Save and continue"}
      </button>
      <p className="mt-[31px] text-center">
        <button name="intent" value="later" disabled={pending} className="link text-[17px] font-semibold">
          {details ? "Only save my name" : "I’ll add this later"}
        </button>
      </p>
    </form>
  );
}
