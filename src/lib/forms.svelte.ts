import { untrack } from "svelte";
import type { Attachment } from "svelte/attachments";
import { applyAction, deserialize, enhance, type ActionResult } from "$app/forms";
import { refreshAll } from "$app/navigation";
import { page } from "$app/state";
import type { FormState } from "#lib/types.ts";

/** Does what a form asks without a server, and says what the form shows next, if anything changes. The demo uses these. */
export type LocalAction<S extends FormState = FormState> = (data: FormData) => S | void | Promise<S | void>;

const OFFLINE = "We couldn't reach Blade. Check your connection and try again.";
const BROKEN = "Something went wrong on our side. Try again.";

/** Sends form data to one of this page's actions, such as "?/visibility", the way an enhanced form would. */
export async function post(action: string, data: FormData): Promise<ActionResult> {
  try {
    const response = await fetch(action, { method: "POST", body: data, headers: { "x-sveltekit-action": "true" } });
    return deserialize(await response.text());
  } catch {
    // Browsers throw when a request gets no answer.
    return { type: "error", error: { message: OFFLINE, status: 0 } };
  }
}

/**
 * One form on a page. Put `{@attach form.enhance}` and `method="POST"` on the <form>, and `action="?/name"`
 * unless the form is local. Without scripts the browser sends it to that action itself, and the
 * answer comes back with the page, so add `<input type="hidden" name="form" value={form.key}>`
 * for the page to know which of its forms it was for. With scripts, nothing people typed is
 * cleared, and a dropped connection shows a message instead of swapping the page for the error screen.
 */
export class Form<S extends FormState = FormState> {
  readonly key: string;
  pending = $state(false);
  #answer = $state<S | null>(null);
  #local?: LocalAction<S>;
  #onOk?: () => void;

  constructor(key: string, options: { local?: LocalAction<S>; onOk?: () => void } = {}) {
    this.key = key;
    this.#local = options.local;
    this.#onOk = options.onOk;
  }

  get local() {
    return !!this.#local;
  }

  /** The last answer. Before scripts have sent anything, that's the one that came with the page. */
  get state(): S {
    if (this.#answer) return this.#answer;
    const served = page.form as (S & { form?: string }) | null;
    return served?.form === this.key ? served : ({} as S);
  }

  /** Shows a message from the page itself, such as a check that failed before sending. */
  set state(value: S) {
    this.#answer = value;
  }

  enhance: Attachment<HTMLFormElement> = (element) => untrack(() => this.#enhance(element));

  #enhance(element: HTMLFormElement) {
    if (this.#local) {
      const local = this.#local;
      const submit = async (event: SubmitEvent) => {
        event.preventDefault();
        if (this.pending) return;
        this.pending = true;
        try {
          const answer = await local(new FormData(element, event.submitter));
          if (answer) this.#settle(answer);
        } finally {
          this.pending = false;
        }
      };
      element.addEventListener("submit", submit);
      return () => element.removeEventListener("submit", submit);
    }

    const enhanced = enhance(element, ({ cancel }) => {
      if (this.pending) return cancel();
      this.pending = true;
      return async ({ result }) => {
        try {
          await this.apply(result);
        } finally {
          this.pending = false;
        }
      };
    });
    return () => enhanced.destroy();
  }

  /** Shows what an action said, and follows it if it moved on to another page. */
  async apply(result: ActionResult) {
    if (result.type === "redirect") return applyAction(result);
    if (result.type === "error") {
      // A status means the server answered, just not well. No status means it never answered.
      if (result.status) console.error("Form failed", result.error);
      this.#answer = { error: result.status ? BROKEN : OFFLINE } as S;
      return;
    }
    const answer = (result.data ?? {}) as S;
    if (result.type === "success") await refreshAll();
    this.#settle(answer);
  }

  #settle(answer: S) {
    this.#answer = answer;
    if (answer.ok) this.#onOk?.();
  }
}

/** Messages come from the server and the database, where apostrophes are typed straight. */
export const curly = (text: string) => text.replaceAll("'", "’");
