/** Money is held in paise everywhere. These are the only places it turns into rupees. */

const whole = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });
const exact = new Intl.NumberFormat("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const MAX_PAISE = 100_000_000_000;

export function rupees(paise: number) {
  const abs = Math.abs(paise);
  return `${paise < 0 ? "−" : ""}₹${(abs % 100 ? exact : whole).format(abs / 100)}`;
}

/** "1240" or "1240.50", the way a bank app wants an amount pasted in. */
export const plainRupees = (paise: number) => (paise % 100 ? (paise / 100).toFixed(2) : String(paise / 100));

/** A link that opens a UPI app with the amount and note filled in. UPI apps want %20 for spaces and a plain @, so URLSearchParams won't do. */
export function upiLink({ upiId, name, amount, note }: { upiId: string; name: string; amount: number; note: string }) {
  return (
    `upi://pay?pa=${upiId}&pn=${encodeURIComponent(name)}` +
    `&am=${(amount / 100).toFixed(2)}&cu=INR&tn=${encodeURIComponent(note)}`
  );
}

/** Reads "1,150", "₹1150.50" and so on. Returns null for anything that isn't a usable amount. */
export function parseRupees(input: unknown): number | null {
  const match = /^(\d+)(?:\.(\d{0,2}))?$/.exec(String(input ?? "").replace(/[₹,\s]/g, ""));
  if (!match) return null;
  const paise = Number(match[1]) * 100 + Number((match[2] ?? "").padEnd(2, "0"));
  return paise > 0 && paise <= MAX_PAISE ? paise : null;
}

/** Groups digits the Indian way while someone types, keeping a decimal part as they wrote it. */
export function groupDigits(input: string) {
  const clean = input.replace(/[^\d.]/g, "");
  const dot = clean.indexOf(".");
  const int = (dot === -1 ? clean : clean.slice(0, dot)).replace(/^0+(?=\d)/, "").slice(0, 10);
  const grouped = int && whole.format(Number(int));
  return dot === -1 ? grouped : `${grouped || "0"}.${clean.slice(dot + 1).replace(/\./g, "").slice(0, 2)}`;
}
