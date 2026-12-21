"use client";

import { startTransition, useActionState, useOptimistic } from "react";
import { setVisibility } from "@/app/o/actions";
import { CopyButton } from "@/components/copy-button";
import { FormMessage } from "@/components/form";
import { Segmented } from "@/components/segmented";
import { card, outlineStrong } from "@/components/ui";

type Visibility = "public" | "invite";

export function WhoCanJoin({
  orgId,
  visibility,
  invitePath,
}: {
  orgId: string;
  visibility: Visibility;
  invitePath: string;
}) {
  const [state, dispatch, pending] = useActionState(setVisibility, {});
  const [shown, setShown] = useOptimistic(visibility);

  function change(next: Visibility) {
    if (next === shown) return;
    const data = new FormData();
    data.set("org", orgId);
    data.set("visibility", next);
    startTransition(() => {
      setShown(next);
      dispatch(data);
    });
  }

  return (
    <section className={`${card} px-5 pt-6 pb-[26px] sm:px-[26px]`}>
      <h2 className="display text-[25px] leading-9">Who can join</h2>
      <Segmented
        small
        className="mt-[17px]"
        label="Who can join"
        value={shown}
        onChange={change}
        disabled={pending}
        options={[
          { value: "public", label: "Public" },
          { value: "invite", label: "Invite only" },
        ]}
      />
      <p className="mt-[18px] text-[16px] leading-[22.5px]">
        {shown === "public"
          ? "Anyone with the link can see transactions, donate, or ask to join. Only members can open receipts."
          : "Hidden. People can only join with your invite link, and only members see anything."}
      </p>
      <FormMessage state={state} className="mt-3" />
      <CopyButton path={invitePath} done="Invite link copied" className={`${outlineStrong} mt-[18.5px] h-[50px] w-full rounded-[12px] text-[17px]`}>
        Copy invite link
      </CopyButton>
    </section>
  );
}
