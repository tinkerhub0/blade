/** Class names shared by links and buttons that look the same. Heights differ, so set those where used. */

const button =
  "inline-flex items-center justify-center text-center font-semibold transition-colors disabled:opacity-60";

export const primary = `${button} bg-crimson text-white hover:bg-crimson-dark`;
export const dark = `${button} bg-ink text-white hover:bg-[#2c2a42]`;
export const outline = `${button} border border-outline bg-white text-ink hover:border-field`;
export const outlineStrong = `${button} border border-field bg-white text-ink hover:border-ink`;

/** The full-width button at the end of a page's main form. */
export const wide = "h-[54px] w-full rounded-[14px] text-[18px]";
/** Buttons in page headers. */
export const compact = "h-12 rounded-[12px] px-5 text-[16px]";

export const input =
  "block w-full border border-field bg-white text-ink outline-none focus:border-ink focus:ring-2 focus:ring-ink/15";
export const inputTall = `${input} rounded-[14px] px-4 text-[18px]`;
export const inputForm = `${input} rounded-[12px]`;

export const label = "block text-[17px] font-medium";
export const card = "rounded-[20px] border border-line bg-white";
