"use client";

import { useForm } from "@/components/form";
import { askToJoin } from "./actions";

export function AskToJoin({ slug, asked, owner }: { slug: string; asked: boolean; owner: string }) {
  const { state, pending, onSubmit } = useForm(askToJoin);
  if (asked) return <p className="text-right font-medium">You&rsquo;ve asked to join. {owner} will answer soon.</p>;
  return (
    <form onSubmit={onSubmit} className="text-right">
      <input type="hidden" name="slug" value={slug} />
      <button disabled={pending} className="font-semibold underline underline-offset-4 focus-visible:outline-white">
        Ask to join
      </button>
      {state.error && <p className="text-[15px] font-medium">{state.error}</p>}
    </form>
  );
}
