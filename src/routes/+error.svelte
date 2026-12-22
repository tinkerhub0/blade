<script lang="ts">
  import { page } from "$app/state";
  import Logo from "#lib/components/Logo.svelte";
  import { compact, primary } from "#lib/ui.ts";
</script>

{#if page.status === 404}
  <main class="mx-auto min-h-dvh max-w-[508px] px-6 py-10 lg:py-[52px]">
    <Logo />
    <h1 class="display mt-20 text-[36px] leading-[1.05] sm:text-[44px]">There’s nothing here</h1>
    <p class="mt-4 text-[18px] leading-7 text-muted">The link may be wrong, or it’s an invite-only org you’re not in.</p>
    <a href="/dashboard" class="{primary} {compact} mt-6">Go to dashboard</a>
  </main>
{:else}
  <main class="mx-auto min-h-dvh max-w-[508px] px-6 py-28">
    <h1 class="display text-[36px] leading-[1.05] sm:text-[44px]">This page didn’t load</h1>
    <p class="mt-4 text-[18px] leading-7 text-muted">Something went wrong on our side. Try again in a moment.</p>
    <button onclick={() => location.reload()} class="{primary} {compact} mt-6">Try again</button>
  </main>
{/if}
