<script lang="ts">
  import type { LocalAction } from "#lib/forms.svelte.ts";
  import { rupees } from "#lib/money.ts";
  import type { ActionCardProps, Donation, LedgerEntry, Org } from "#lib/types.ts";
  import { compact, outline, primary } from "#lib/ui.ts";
  import ActionCard from "./ActionCard.svelte";
  import CopyButton from "./CopyButton.svelte";
  import DonationsToConfirm from "./DonationsToConfirm.svelte";
  import LabelledBudgetBar from "./LabelledBudgetBar.svelte";
  import Ledger from "./Ledger.svelte";
  import RaiseBudget from "./RaiseBudget.svelte";

  let {
    org,
    base,
    donationPage,
    entries,
    cards,
    donations,
    raise,
    answer,
  }: {
    org: Org;
    base: string;
    donationPage: string;
    entries: LedgerEntry[];
    cards: ActionCardProps[];
    donations: Donation[];
    raise?: LocalAction;
    answer?: LocalAction;
  } = $props();
</script>

<header class="flex flex-wrap items-center justify-between gap-x-6 gap-y-4 pt-7 lg:pt-8">
  <div class="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2">
    <h1 class="display text-[30px] leading-[1.1] break-words sm:text-[34px]">{org.name}</h1>
    <span class="flex h-[29px] items-center rounded-full border border-outline px-[11px] text-[14px] font-medium">
      {org.visibility === "public" ? "Public org" : "Invite only"}
    </span>
  </div>
  <div class="flex gap-[10px] max-sm:w-full">
    {#if org.visibility === "public"}
      <CopyButton
        path={donationPage}
        done="Link copied"
        class="{outline} {compact} max-sm:flex-[1.3] max-sm:px-2 sm:min-w-[188px]"
      >
        Share donation page
      </CopyButton>
    {/if}
    <a href="{base}/upload" class="{primary} {compact} font-bold max-sm:flex-1 max-sm:px-2">Upload receipt</a>
  </div>
</header>

<section aria-label="Budget" class="mt-9 lg:mt-[32.5px]">
  <div class="flex flex-wrap items-baseline gap-x-4 gap-y-2">
    <p class="figure text-[68px] tracking-[-0.045em] sm:text-[100px]">{rupees(org.balance)}</p>
    <p class="text-[18px] text-muted sm:text-[20px]">left of {rupees(org.budget_set + org.donated)}</p>
    {#if org.is_owner}
      <RaiseBudget orgId={org.id} local={raise} />
    {/if}
  </div>
  <div class="mt-6 lg:mt-5">
    <LabelledBudgetBar spent={org.spent} held={org.held} free={org.free} />
  </div>
</section>

{#if cards.length > 0}
  <div class="mt-9 grid gap-4 {cards.length > 1 ? 'sm:grid-cols-2' : ''}">
    {#each cards as card (card.title)}
      <ActionCard {...card} />
    {/each}
  </div>
{/if}
{#if donations.length > 0}
  <DonationsToConfirm {donations} local={answer} />
{/if}

<section class="mt-[36.5px]">
  <div class="flex flex-wrap items-baseline justify-between gap-x-4">
    <h2 class="display text-[24px] leading-8 tracking-[-0.01em]">Transactions</h2>
    <p class="text-[15px] text-muted">
      {org.visibility === "public"
        ? `Anyone can see entries. ${org.members === 1 ? "Only you" : `The ${org.members} members`} can open receipts`
        : org.members === 1
          ? "Everyone who joins can see every entry and receipt"
          : `${org.members === 2 ? "Both" : `All ${org.members}`} members can see every entry and receipt`}
    </p>
  </div>
  <div class="mt-[15px]">
    <Ledger {entries} {base} />
  </div>
</section>
