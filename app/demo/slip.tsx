import { rupees } from "@/lib/money";
import type { Slip as SlipText } from "./data";

/** The receipt font has no rupee sign. */
const printed = (amount: number) => rupees(amount).replace("₹", "");

const dashes = "h-px bg-[repeating-linear-gradient(90deg,#a9a8b8_0_4px,#0000_4px_7px)]";

/** A paper receipt, drawn. Stands in for the photo people would upload. */
export function Slip({ slip, amount }: { slip: SlipText; amount: number }) {
  const total = printed(amount);
  return (
    <div className="w-[290px] max-w-full rotate-[-1.5deg] font-receipt drop-shadow-[0_10px_20px_rgb(29_27_46/0.2)]">
      <div className="torn bg-white px-7 pt-9 pb-12">
        <p className="text-center text-[20px] leading-7 font-medium">{slip.shop}</p>
        <div className={`my-5 ${dashes}`} />
        <p className="flex justify-between gap-3 text-[16px] leading-7">
          <span>{slip.item}</span>
          <span>{total}</span>
        </p>
        <div className={`my-5 ${dashes}`} />
        <p className="flex items-baseline justify-between font-medium">
          <span className="text-[17px]">TOTAL</span>
          <span className="text-[26px] leading-none">{total}</span>
        </p>
      </div>
    </div>
  );
}

/** Small enough to pick from a row of three. */
export function SmallSlip({ slip, amount }: { slip: SlipText; amount: number }) {
  return (
    <span className="block font-receipt drop-shadow-[0_5px_10px_rgb(29_27_46/0.18)]">
      <span className="torn block bg-white px-2 pt-5 pb-7 text-center [--tooth:6px]">
        <span className="block text-[11px] leading-4 font-medium sm:text-[12px]">{slip.shop}</span>
        <span className={`my-3 block ${dashes}`} />
        <span className="block text-[10.5px] leading-4 text-muted sm:text-[12px]">{slip.item}</span>
        <span className="mt-2 block text-[17px] leading-6 font-medium">{printed(amount)}</span>
      </span>
    </span>
  );
}
