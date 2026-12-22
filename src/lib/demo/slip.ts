import { rupees } from "#lib/money.ts";

/** The receipt font has no rupee sign. */
export const printed = (amount: number) => rupees(amount).replace("₹", "");

export const dashes = "h-px bg-[repeating-linear-gradient(90deg,#a9a8b8_0_4px,#0000_4px_7px)]";
