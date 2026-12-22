import { fail } from "@sveltejs/kit";
import type { PostgrestError } from "@supabase/supabase-js";
import { explain } from "#lib/errors.ts";
import type { FormState } from "#lib/types.ts";

export const field = (data: FormData, key: string) => String(data.get(key) ?? "").trim();

/** Which of the page's forms sent this, so without scripts the answer shows on the right one (see forms.svelte.ts). */
const which = (data: FormData) => String(data.get("form") ?? "");

export const refuse = (data: FormData, error: string) => fail(400, { form: which(data), error });

export const answer = <S extends FormState>(data: FormData, state: S) => ({ form: which(data), ...state });

/** Done, or why not. Pages refresh after it works, so everyone sees the new numbers. */
export const finish = (data: FormData, error: PostgrestError | null) =>
  error ? refuse(data, explain(error)) : answer(data, { ok: Date.now() });
