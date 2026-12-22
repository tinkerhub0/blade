<script lang="ts" module>
  import type { LedgerEntry } from "#lib/types.ts";

  /** Members get a true preview: the database only trims these for people outside the org. */
  const asOutsider = (entries: LedgerEntry[]) =>
    entries.filter((entry) => entry.status !== "sent_back").map((entry) => ({ ...entry, receipt_id: null }));
</script>

<script lang="ts">
  import type { Snippet } from "svelte";
  import { rupees } from "#lib/money.ts";
  import type { Org } from "#lib/types.ts";
  import LabelledBudgetBar from "./LabelledBudgetBar.svelte";
  import Ledger from "./Ledger.svelte";
  import Logo from "./Logo.svelte";

  /** The page anyone can open for a public org: donate up top, the whole ledger underneath. */
  let {
    org,
    base,
    home,
    entries,
    join,
    children,
  }: {
    org: Org;
    base: string;
    home: string;
    entries: LedgerEntry[];
    /** What people outside the org get in the corner. */
    join?: Snippet;
    children: Snippet;
  } = $props();
</script>

<main>
  <div class="bg-crimson text-white">
    <div class="mx-auto max-w-[1140px] px-5 pt-6 pb-14 sm:px-8 lg:px-0 lg:pt-10 lg:pb-[90px]">
      <header class="flex items-center justify-between gap-4 text-[17px] font-semibold">
        <a href={home} aria-label="Blade"><Logo look="onRed" /></a>
        {#if org.is_member}
          <a href={base} class="underline underline-offset-4">Back to {org.name}</a>
        {:else}
          {@render join?.()}
        {/if}
      </header>
      {@render children()}
    </div>
  </div>

  <div class="mx-auto max-w-[1140px] px-5 py-12 sm:px-8 lg:px-0 lg:py-16">
    <section aria-label="Budget">
      <div class="flex flex-wrap items-baseline gap-x-4">
        <h2 class="figure text-[52px] sm:text-[72px]">{rupees(org.balance)}</h2>
        <p class="text-[18px] text-muted sm:text-[20px]">left of {rupees(org.budget_set + org.donated)}</p>
      </div>
      <div class="mt-5">
        <LabelledBudgetBar spent={org.spent} held={org.held} free={org.free} />
      </div>
    </section>
    <section class="mt-10">
      <div class="flex flex-wrap items-baseline justify-between gap-x-4">
        <h2 class="display text-[25px] leading-8">Transactions</h2>
        <p class="text-[15px] text-muted">{org.is_member ? "This is what anyone can see" : "Receipts are for members only"}</p>
      </div>
      <div class="mt-[15px]">
        <Ledger entries={org.is_member ? asOutsider(entries) : entries} {base} />
      </div>
    </section>
  </div>
</main>
