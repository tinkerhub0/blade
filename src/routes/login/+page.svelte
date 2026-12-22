<script lang="ts">
  import FormMessage from "#lib/components/FormMessage.svelte";
  import Logo from "#lib/components/Logo.svelte";
  import ReceiptArt from "#lib/components/ReceiptArt.svelte";
  import { Form } from "#lib/forms.svelte.ts";
  import { inputTall, label, outline, primary, wide } from "#lib/ui.ts";
  import type { PageProps } from "./$types";

  let { data }: PageProps = $props();

  const form = new Form("enter");
  const message = $derived(
    data.problem && !form.state.error && !form.state.notice
      ? { error: "That link is old or already used. Try signing in, or press “Forgot it?” for a new one." }
      : form.state,
  );
</script>

<div class="grid min-h-dvh lg:grid-cols-[minmax(0,620fr)_minmax(0,660fr)]">
  <main class="flex flex-col px-6 py-10 lg:px-[51.5px] lg:pt-[56.5px] lg:pb-[53px]">
    <Logo />
    <div class="my-auto max-w-[440px] py-10">
      <h1 class="figure text-[44px] leading-[0.983] tracking-[-0.044em] sm:text-[60px]">
        One budget.<br />Every receipt<br />in the open.
      </h1>
      <p class="mt-6 text-[19px] leading-7 text-muted">
        Set a budget for your event, let people upload what they spent, and pay them back.
      </p>
      <form method="POST" action="?/enter" {@attach form.enhance} class="mt-8">
        <input type="hidden" name="form" value={form.key} />
        <input type="hidden" name="next" value={data.next} />
        <label for="email" class={label}>Email</label>
        <input
          id="email"
          name="email"
          type="email"
          autocomplete="email"
          required
          placeholder="you@example.com"
          class="{inputTall} mt-[6px] h-[54px]"
        />
        <div class="mt-4 flex items-baseline justify-between">
          <label for="password" class={label}>Password</label>
          <a href="/forgot-password" class="link text-[15px] font-medium">Forgot it?</a>
        </div>
        <input
          id="password"
          name="password"
          type="password"
          autocomplete="current-password"
          required
          placeholder="At least 8 characters"
          class="{inputTall} mt-[6px] h-[54px]"
        />
        <FormMessage state={message} class="mt-3" />
        <button name="intent" value="signin" disabled={form.pending} class="{primary} {wide} mt-[13.5px] font-bold">
          Sign in
        </button>
        <button name="intent" value="create" disabled={form.pending} class="{outline} {wide} mt-[14px]">
          Create an account
        </button>
      </form>
    </div>
    <p class="text-[15px] text-muted">New here? Pick a password and create your account.</p>
  </main>
  <div class="hidden items-center justify-center overflow-hidden bg-crimson lg:flex">
    <ReceiptArt />
  </div>
</div>
