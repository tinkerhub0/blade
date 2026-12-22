<script lang="ts">
  import type { LocalAction } from "#lib/forms.svelte.ts";
  import type { Donation } from "#lib/types.ts";
  import DonationRow from "./DonationRow.svelte";

  let { donations, local }: { donations: Donation[]; local?: LocalAction } = $props();
</script>

<section class="mt-4 rounded-[16px] border border-line bg-white">
  <div class="px-5 pt-4 pb-3">
    <h2 class="text-[18px] leading-[25px] font-semibold">Did these donations arrive?</h2>
    <p class="text-[15px] leading-[21px] text-muted">
      Check your bank app for the code in the payment note. The budget goes up once you confirm.
    </p>
  </div>
  <ul>
    {#each donations as donation (donation.id)}
      <DonationRow {donation} {local} />
    {/each}
  </ul>
</section>
