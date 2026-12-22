const TIME_ZONE = "Asia/Kolkata";

const dayMonth = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: TIME_ZONE });
const dayMonthYear = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: TIME_ZONE,
});
const isoDay = new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE });

/** "21 Dec", with the year added once it isn't this year. */
export function shortDate(value: string) {
  const date = new Date(value);
  const thisYear = isoDay.format(new Date()).slice(0, 4) === isoDay.format(date).slice(0, 4);
  return (thisYear ? dayMonth : dayMonthYear).format(date).replace("Sept", "Sep");
}

/** Today in India as yyyy-mm-dd, for date inputs. */
export const today = () => isoDay.format(new Date());

export const firstName = (name: string) => name.trim().split(/\s+/)[0];

export function initials(name: string) {
  const words = name.trim().split(/\s+/);
  const picked = words.length > 1 ? [words[0], words[words.length - 1]] : [words[0]];
  return picked.map((word) => [...word][0] ?? "").join("").toUpperCase();
}

export const count = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

export const list = (items: string[]) =>
  new Intl.ListFormat("en-GB", { style: "long", type: "conjunction" }).format(items);

/** Only follow redirects that stay on this site. Anything but plain ASCII would break the Location header. */
export function safeNext(value: unknown, fallback = "/dashboard") {
  const next = typeof value === "string" ? value : "";
  return /^\/(?!\/)[!-[\]-~]*$/.test(next) ? next : fallback;
}

/** A page that sends people on to `next` when they're done there. */
export const withNext = (path: string, next: string) => `${path}?next=${encodeURIComponent(next)}`;

/** Svelte trims spaces at the edges of an element or block, so a separator that starts with one goes in an expression. */
export const dot = " · ";
