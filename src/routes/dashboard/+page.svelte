<script lang="ts" module>
  import { rupees } from "#lib/money.ts";
  import { count, list } from "#lib/text.ts";
  import type { MyOrg } from "#lib/types.ts";

  const sum = (orgs: MyOrg[], key: "owed_to_me" | "holding" | "i_owe") =>
    orgs.reduce((total, org) => total + org[key], 0);

  /** The one thing in this org that most needs doing, and whether it's yours to do. */
  function status(org: MyOrg): { text: string; urgent: boolean } {
    if (org.to_review > 0) return { text: `${count(org.to_review, "receipt")} to review`, urgent: true };
    if (org.to_confirm > 0) return { text: `${count(org.to_confirm, "donation")} to confirm`, urgent: true };
    if (org.to_join > 0) return { text: `${count(org.to_join, "person", "people")} asking to join`, urgent: true };
    if (org.i_owe > 0) return { text: `${rupees(org.i_owe)} to pay back`, urgent: true };
    if (org.to_fix > 0) return { text: `${count(org.to_fix, "receipt")} sent back to you`, urgent: true };
    if (org.owed_to_me > 0) return { text: `Owes you ${rupees(org.owed_to_me)}`, urgent: false };
    if (org.holding > 0) return { text: `You hold a ${rupees(org.holding)} advance`, urgent: false };
    return { text: "Nothing waiting on you", urgent: false };
  }
</script>

<script lang="ts">
  import Avatar from "#lib/components/Avatar.svelte";
  import BudgetBar from "#lib/components/BudgetBar.svelte";
  import Legend from "#lib/components/Legend.svelte";
  import Logo from "#lib/components/Logo.svelte";
  import { compact, primary } from "#lib/ui.ts";
  import type { PageProps } from "./$types";

  let { data }: PageProps = $props();
  const { profile, orgs, receipts } = $derived(data);

  const owed = $derived(sum(orgs, "owed_to_me"));
  const totals = $derived([
    ["Advance you’re holding", sum(orgs, "holding")],
    ["You need to pay others", sum(orgs, "i_owe")],
  ] as const);
  const because = $derived.by(() => {
    const owing = orgs.filter((org) => org.owed_to_me > 0).map((org) => org.name);
    if (owed === 0) return "Nothing to collect right now.";
    if (receipts.length === 1) return `${owing[0]} approved your receipt for ${receipts[0].title}.`;
    return `${list(owing)} approved ${count(receipts.length, "of your receipts", "of your receipts")}.`;
  });
</script>

<div class="mx-auto min-h-dvh max-w-[1120px] px-5 pt-6 pb-16 sm:px-8 lg:px-0 lg:pt-[28.5px]">
  <header class="flex items-center justify-between">
    <Logo />
    <a href="/payment-details" title="Your name and payment details" class="flex items-center gap-[10px]">
      <span class="max-w-[45vw] truncate text-[16px] font-medium">{profile.name}</span>
      <Avatar name={profile.name} size={40} />
    </a>
  </header>

  <main>
    <section class="mt-10 flex flex-wrap items-end justify-between gap-x-10 gap-y-8 lg:mt-[47.5px]">
      <div>
        <h1 class="text-[18px] leading-7 text-muted">You’re owed</h1>
        <p class="figure text-[72px] leading-[0.95] tracking-[-0.045em] sm:text-[100px]">{rupees(owed)}</p>
        <p class="mt-[9.5px] text-[17px] leading-6">{because}</p>
      </div>
      <dl class="flex gap-10">
        {#each totals as [label, amount] (label)}
          <div class="flex flex-col-reverse">
            <dt class="mt-[3px] text-[16px] leading-6 text-muted">{label}</dt>
            <dd class="text-[26px] leading-8 font-semibold">{rupees(amount)}</dd>
          </div>
        {/each}
      </dl>
    </section>

    <section class="mt-12 lg:mt-[45px]">
      <div class="flex items-center justify-between gap-4">
        <h2 class="display text-[24px] leading-8 sm:text-[28px]">Your orgs and events</h2>
        <a href="/new" class="{primary} {compact} shrink-0">Create an org</a>
      </div>
      {#if orgs.length === 0}
        <div class="mt-4 rounded-[20px] border-2 border-dashed border-outline px-6 py-14 text-center">
          <p class="text-[20px] font-semibold">You’re not in any orgs yet</p>
          <p class="mt-1 text-[16px] text-muted">Create one for your event, or open an invite link someone sent you.</p>
        </div>
      {:else}
        <ul class="mt-[15px] grid gap-[18px] sm:grid-cols-2 lg:grid-cols-3">
          {#each orgs as org (org.id)}
            {const { text, urgent } = $derived(status(org))}
            <li>
              <a
                href="/o/{org.slug}"
                class="block h-full rounded-[20px] bg-white px-[22px] pt-[21px] pb-[21px] {urgent
                  ? 'border-2 border-ink'
                  : 'border border-line p-[1px] px-[23px] pt-[22px] pb-[22px] hover:border-field'}"
              >
                <h3 class="truncate text-[21px] leading-8 font-semibold">{org.name}</h3>
                <p class="text-[16px] leading-[22px] text-muted">
                  {org.is_owner ? "Owner" : "Member"} · {org.visibility === "public" ? "Public" : "Invite only"}
                </p>
                <p class="mt-[21px] flex flex-wrap items-baseline gap-x-1">
                  <span class="figure text-[46px]">{rupees(org.balance)}</span>
                  <span class="text-[16px] text-muted">left of {rupees(org.budget)}</span>
                </p>
                <div class="mt-[22px]">
                  <BudgetBar size="sm" spent={org.spent} held={org.held} free={org.free} />
                </div>
                <p class="mt-[22px] text-[16px] leading-6 font-semibold {urgent ? 'text-crimson-dark' : ''}">{text}</p>
              </a>
            </li>
          {/each}
        </ul>
        <div class="mt-[15px]">
          <Legend />
        </div>
      {/if}
    </section>
  </main>
</div>
