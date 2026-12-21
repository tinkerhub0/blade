"use client";

import { acceptInvite } from "@/app/d/[slug]/actions";
import { FormMessage, useForm } from "@/components/form";
import { primary, wide } from "@/components/ui";

export function JoinButton({ token }: { token: string }) {
  const { state, pending, onSubmit } = useForm(acceptInvite);
  return (
    <form onSubmit={onSubmit} className="mt-7">
      <input type="hidden" name="token" value={token} />
      <FormMessage state={state} className="mb-3" />
      <button disabled={pending} className={`${primary} ${wide} font-bold`}>
        Join
      </button>
    </form>
  );
}
