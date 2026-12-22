<script lang="ts">
  import DonationPanel from "#lib/components/DonationPanel.svelte";
  import PublicOrg from "#lib/components/PublicOrg.svelte";
  import { Form } from "#lib/forms.svelte.ts";
  import { firstName } from "#lib/text.ts";
  import type { PageProps } from "./$types";

  let { data }: PageProps = $props();
  const { org, entries, setLabel } = $derived(data);
  const ask = new Form("ask");
</script>

{#snippet join()}
  {#if org.has_requested}
    <p class="text-right font-medium">You’ve asked to join. {firstName(org.owner_name)} will answer soon.</p>
  {:else}
    <form method="POST" action="?/ask" {@attach ask.enhance} class="text-right">
      <input type="hidden" name="form" value={ask.key} />
      <button disabled={ask.pending} class="font-semibold underline underline-offset-4 focus-visible:outline-white">
        Ask to join
      </button>
      {#if ask.state.error}<p class="text-[15px] font-medium">{ask.state.error}</p>{/if}
    </form>
  {/if}
{/snippet}

<PublicOrg {org} base="/o/{org.slug}" home="/" {entries} {join}>
  <DonationPanel
    slug={org.slug}
    name={org.name}
    owner={org.owner_name}
    takesUpi={org.owner_takes_upi}
    set={org.budget_set}
    {setLabel}
    donated={org.donated}
    donors={org.donors}
  />
</PublicOrg>
