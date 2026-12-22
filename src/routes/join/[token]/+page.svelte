<script lang="ts">
  import FormMessage from "#lib/components/FormMessage.svelte";
  import Logo from "#lib/components/Logo.svelte";
  import OrgTile from "#lib/components/OrgTile.svelte";
  import { Form } from "#lib/forms.svelte.ts";
  import { count } from "#lib/text.ts";
  import { compact, primary, wide } from "#lib/ui.ts";
  import type { PageProps } from "./$types";

  let { data }: PageProps = $props();
  const invite = $derived(data.invite);
  const form = new Form("join");
</script>

<svelte:head>
  <meta name="robots" content="noindex" />
</svelte:head>

<main class="mx-auto min-h-dvh max-w-[508px] px-6 py-10 lg:py-[52px]">
  <Logo />
  {#if invite}
    <div class="mt-20 rounded-[24px] border border-line bg-white p-6 text-center sm:p-9">
      <OrgTile name={invite.name} class="mx-auto size-16 rounded-[18px] bg-crimson text-[24px]" />
      <h1 class="display mt-5 text-[32px] leading-[1.1] break-words">Join {invite.name}</h1>
      <p class="mt-3 text-[17px] leading-6 text-muted">
        {invite.owner_name} runs it, with {count(invite.members, "member")} so far. You’ll see every transaction and can
        send in your receipts.
      </p>
      <form method="POST" action="?/join" {@attach form.enhance} class="mt-7">
        <input type="hidden" name="form" value={form.key} />
        <FormMessage state={form.state} class="mb-3" />
        <button disabled={form.pending} class="{primary} {wide} font-bold">Join</button>
      </form>
    </div>
  {:else}
    <div class="mt-20">
      <h1 class="display text-[36px] leading-[1.05]">This invite link doesn’t work</h1>
      <p class="mt-4 text-[18px] leading-7 text-muted">Ask whoever sent it for a new one.</p>
      <a href="/dashboard" class="{primary} {compact} mt-6">Go to dashboard</a>
    </div>
  {/if}
</main>
