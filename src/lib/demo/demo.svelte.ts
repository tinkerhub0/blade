import { createContext } from "svelte";
import { goto } from "$app/navigation";
import { page } from "$app/state";
import type { LocalAction } from "#lib/forms.svelte.ts";
import { parseRupees } from "#lib/money.ts";
import type { DonationState, FormState } from "#lib/types.ts";
import * as data from "./data.ts";
import type { Viewer } from "./next-step.ts";

export const BASE = "/demo";
export const DONATE = `${BASE}/donate`;

/** Some screens only make sense for one person, so opening them, or pressing back to them, shows that person. */
export function whoSees(path: string, picked: Viewer): Viewer {
  if (path === DONATE) return picked;
  if ([`${BASE}/receipts`, `${BASE}/payouts`].includes(path) || picked === "visitor") return "anjali";
  return picked;
}

const text = (form: FormData, key: string) => String(form.get(key) ?? "").trim();

/** The made-up org, and everything people can do to it. It all lives in this tab. */
export class Demo {
  state = $state.raw<data.State>() as data.State;
  picked = $state<Viewer>("anjali");
  /** Goes up when the demo starts over, so half-filled forms are cleared too. */
  round = $state(0);
  /**
   * Where the page that's loading is. It's set the moment someone presses, so a second press
   * can't slip in before the page has caught up, and switching person while it loads isn't undone when it arrives.
   */
  heading: string | null = null;
  /** When the last receipt was decided. The next one shows at once, so a double press would decide it too. */
  #decided = 0;

  constructor(now: number) {
    const path = page.url.pathname;
    this.state = data.start(now);
    this.picked = path === DONATE ? "visitor" : path === `${BASE}/upload` ? "dev" : "anjali";
  }

  get path() {
    return page.url.pathname;
  }
  get viewer() {
    return whoSees(this.path, this.picked);
  }
  /** The member whose screen this is, or null for someone outside the org. */
  get me() {
    return this.viewer === "visitor" ? null : this.viewer;
  }
  get org() {
    return data.readOrg(this.state, this.me);
  }

  #change(next: data.State | string): FormState {
    if (typeof next === "string") return { error: next };
    this.state = next;
    return data.saved();
  }

  /** A newer page replaces one still loading, so the last place asked for is where you end up. */
  go(href: string) {
    // The page already shown has the new state; loading it again would only make people wait.
    if (href === this.path) return;
    const to = href.split("?")[0];
    if (to !== this.path) this.heading = to;
    void goto(href);
  }

  become(next: Viewer, href?: string) {
    this.picked = next;
    const where = this.heading ?? this.path;
    const fits = where !== DONATE && whoSees(where, next) === next;
    if (href) this.go(href);
    else if (next === "visitor") this.go(DONATE);
    else if (!fits) this.go(BASE);
  }

  startOver() {
    this.state = data.restart();
    this.picked = "anjali";
    this.round += 1;
    this.go(BASE);
  }

  review: LocalAction = (form) => {
    // Presses while the queue loads, or a double press, would decide the next receipt as well.
    const at = data.clock();
    if (this.heading || at - this.#decided < 500) return;
    const id = text(form, "receipt");
    const result = this.#change(
      form.get("decision") === "send_back"
        ? data.sendBack(this.state, id, text(form, "note"))
        : data.approve(this.state, id),
    );
    if (result.error) return result;
    this.#decided = at;
    this.go(`${BASE}/receipts`);
    return result;
  };

  pay: LocalAction = (form) =>
    this.#change(data.markPaid(this.state, form.getAll("receipt").map(String), text(form, "reference")));

  advance: LocalAction = (form) =>
    this.#change(data.giveAdvance(this.state, text(form, "person"), parseRupees(form.get("amount"))));

  raise: LocalAction = (form) => this.#change(data.raiseBudget(this.state, parseRupees(form.get("amount"))));

  answer: LocalAction = (form) =>
    this.#change(data.answerDonation(this.state, text(form, "donation"), form.get("answer") === "yes"));

  donate: LocalAction<DonationState> = (form) => {
    const amount = parseRupees(form.get("amount"));
    if (!amount) return { error: "Enter an amount above ₹0." };
    const owner = this.org.owner_name;
    const { state: next, reference } = data.donate(this.state, amount, text(form, "name"), text(form, "message"));
    return { ...this.#change(next), pay: { amount, owner, reference, upiId: "", link: "", qr: "" } };
  };

  /** Returns what's wrong, or opens the receipt that was sent. */
  send(sending: data.Sending) {
    // Pressing send again while the receipt opens would send it twice.
    if (this.heading) return;
    const sent = data.sendReceipt(this.state, this.me!, sending);
    if (typeof sent === "string") return sent;
    this.state = sent.state;
    this.go(`${BASE}/receipts/${sent.id}`);
  }
}

export const [useDemo, setDemo] = createContext<Demo>();
