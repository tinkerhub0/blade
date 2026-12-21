"use client";

import { useLayoutEffect, useRef } from "react";
import { groupDigits } from "@/lib/money";

/** A rupee amount that adds commas as you type. */
export function MoneyInput({
  id,
  name,
  value,
  onChange,
  look,
  autoFocus,
}: {
  id: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
  look: string;
  autoFocus?: boolean;
}) {
  const ref = useRef<HTMLInputElement>(null);
  /** How many characters sit after the caret, so commas appearing doesn't move it. */
  const tail = useRef<number | null>(null);

  useLayoutEffect(() => {
    if (tail.current === null || !ref.current) return;
    const at = Math.max(0, ref.current.value.length - tail.current);
    ref.current.setSelectionRange(at, at);
    tail.current = null;
  });

  return (
    <div className={`flex items-center has-focus:border-ink ${look}`} onClick={() => ref.current?.focus()}>
      <span aria-hidden className="mr-[0.08em] sm:mr-[6.5px]">
        ₹
      </span>
      <input
        ref={ref}
        id={id}
        name={name}
        value={value}
        inputMode="decimal"
        autoComplete="off"
        autoFocus={autoFocus}
        placeholder="0"
        className="w-full min-w-0 bg-transparent outline-none placeholder:text-outline"
        onChange={(event) => {
          const { value: typed, selectionStart } = event.target;
          tail.current = typed.length - (selectionStart ?? typed.length);
          onChange(groupDigits(typed));
        }}
      />
    </div>
  );
}

export const boxedMoney =
  "figure rounded-[16px] border border-field bg-white px-5 tracking-[-0.03em] has-focus:ring-2 has-focus:ring-ink/15";
