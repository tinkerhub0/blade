import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { OrgTile } from "@/components/avatar";
import { Logo } from "@/components/logo";
import { compact, primary } from "@/components/ui";
import { createClient } from "@/lib/supabase/server";
import { count } from "@/lib/text";
import { JoinButton } from "./join-button";

export const metadata: Metadata = { title: "You’re invited", robots: { index: false } };

export default async function JoinPage({ params }: PageProps<"/join/[token]">) {
  const { token } = await params;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("peek_invite", { p_token: token });
  if (error) throw error;
  const invite = data[0];
  if (invite?.is_member) redirect(`/o/${invite.slug}`);

  return (
    <main className="mx-auto min-h-dvh max-w-[508px] px-6 py-10 lg:py-[52px]">
      <Logo />
      {invite ? (
        <div className="mt-20 rounded-[24px] border border-line bg-white p-6 text-center sm:p-9">
          <OrgTile name={invite.name} className="mx-auto size-16 rounded-[18px] bg-crimson text-[24px]" />
          <h1 className="display mt-5 text-[32px] leading-[1.1] break-words">Join {invite.name}</h1>
          <p className="mt-3 text-[17px] leading-6 text-muted">
            {invite.owner_name} runs it, with {count(invite.members, "member")} so far. You&rsquo;ll see every
            transaction and can send in your receipts.
          </p>
          <JoinButton token={token} />
        </div>
      ) : (
        <div className="mt-20">
          <h1 className="display text-[36px] leading-[1.05]">This invite link doesn&rsquo;t work</h1>
          <p className="mt-4 text-[18px] leading-7 text-muted">Ask whoever sent it for a new one.</p>
          <Link href="/dashboard" className={`${primary} ${compact} mt-6`}>
            Go to dashboard
          </Link>
        </div>
      )}
    </main>
  );
}
