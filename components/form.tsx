"use client";

import { unstable_isUnrecognizedActionError as isOutdatedPage } from "next/navigation";
import { startTransition, useActionState, useEffect, useRef, type SubmitEvent } from "react";

export type FormState = { error?: string; notice?: string; ok?: number };
export type FormAction = (state: FormState, data: FormData) => Promise<FormState>;

/** Without this, a dropped connection swaps the page, and everything typed into it, for the error screen. */
export function keepPage<S extends FormState>(action: (state: S, data: FormData) => Promise<S>) {
  return async (state: S, data: FormData): Promise<S | FormState> => {
    try {
      return await action(state, data);
    } catch (error) {
      // Browsers throw a TypeError when a request gets no answer. Redirects are thrown too, so pass the rest on.
      if (error instanceof TypeError) {
        return { error: "We couldn't reach Blade. Check your connection and try again." };
      }
      if (isOutdatedPage(error)) return { error: "Blade was just updated. Refresh this page and try again." };
      throw error;
    }
  };
}

/**
 * Runs a server action from a form without React clearing the fields afterwards,
 * so nothing people typed is lost when the server says no. Spread `form` onto the <form>:
 * its `action` is what sends the form when the page's scripts are slow or blocked. Without it the
 * browser would put every field, passwords included, in the address bar and send nothing.
 * That needs the server action itself, so it gets its own state, which the scripts pick up from.
 */
export function useForm(action: FormAction, onOk?: () => void) {
  const [sent, send] = useActionState(action, {});
  const [state, dispatch, pending] = useActionState(keepPage(action), sent);
  const done = useRef(onOk);
  useEffect(() => {
    done.current = onOk;
  });
  useEffect(() => {
    if (state.ok) done.current?.();
  }, [state.ok]);

  function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const data = new FormData(event.currentTarget, event.nativeEvent.submitter);
    startTransition(() => dispatch(data));
  }

  return { state, pending, form: { action: send, onSubmit } };
}

/** Messages come from the server and the database, where apostrophes are typed straight. */
const curly = (text: string) => text.replaceAll("'", "’");

export function FormMessage({ state, className = "" }: { state: FormState; className?: string }) {
  return (
    <div aria-live="polite" className={state.error || state.notice ? className : ""}>
      {state.error && <p className="text-[15px] leading-snug font-medium text-crimson-dark">{curly(state.error)}</p>}
      {state.notice && <p className="text-[15px] leading-snug font-medium text-green">{curly(state.notice)}</p>}
    </div>
  );
}
