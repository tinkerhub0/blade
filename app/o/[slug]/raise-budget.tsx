"use client";

import { useState } from "react";
import { raiseBudget } from "@/app/o/actions";
import { FormMessage, useForm, type FormAction } from "@/components/form";
import { MoneyInput } from "@/components/money-input";
import { outlineStrong, primary } from "@/components/ui";

export function RaiseBudget({ orgId, action = raiseBudget }: { orgId: string; action?: FormAction }) {
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState("");
  const { state, pending, form } = useForm(action, () => {
    setOpen(false);
    setAmount("");
  });

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="link text-[16px] font-medium sm:ml-auto">
        Raise budget
      </button>
    );
  }
  return (
    <form {...form} className="w-full self-center sm:ml-auto sm:w-auto">
      <input type="hidden" name="org" value={orgId} />
      <label htmlFor="raise" className="block text-[15px] font-medium">
        Add to the budget
      </label>
      <div className="mt-1 flex gap-2">
        <MoneyInput
          id="raise"
          name="amount"
          value={amount}
          onChange={setAmount}
          autoFocus
          look="h-11 w-36 rounded-[12px] border border-field bg-white px-3 text-[17px] font-medium"
        />
        <button disabled={pending} className={`${primary} h-11 rounded-[12px] px-4 text-[16px]`}>
          Add
        </button>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className={`${outlineStrong} h-11 rounded-[12px] px-4 text-[16px]`}
        >
          Cancel
        </button>
      </div>
      <FormMessage state={state} className="mt-2" />
    </form>
  );
}
