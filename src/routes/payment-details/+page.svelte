<script lang="ts">
  import FormMessage from "#lib/components/FormMessage.svelte";
  import Logo from "#lib/components/Logo.svelte";
  import Segmented from "#lib/components/Segmented.svelte";
  import { Form } from "#lib/forms.svelte.ts";
  import type { PaymentDetails } from "#lib/types.ts";
  import { inputTall, label, primary, wide } from "#lib/ui.ts";
  import type { PageProps } from "./$types";

  let { data }: PageProps = $props();
  const { next, profile, details } = $derived(data);

  const form = new Form("save");
  const signOut = new Form("signout");
  // svelte-ignore state_referenced_locally
  let method = $state<PaymentDetails["method"]>(data.details?.method ?? "upi");
  const field = `${inputTall} mt-[6px] h-[52px]`;
</script>

<div class="mx-auto min-h-dvh max-w-[1280px] px-6 py-10 lg:px-[52px] lg:pt-[57px] lg:pb-14">
  <header class="flex items-center justify-between">
    {#if profile}
      <a href="/dashboard"><Logo /></a>
    {:else}
      <Logo />
    {/if}
    <form method="POST" action="?/signout" {@attach signOut.enhance}>
      <input type="hidden" name="form" value={signOut.key} />
      <button disabled={signOut.pending} class="text-[16px] font-medium text-muted hover:text-ink">Sign out</button>
    </form>
  </header>
  <main class="mt-12 grid gap-10 lg:mt-[64.5px] lg:grid-cols-[480px_508px] lg:justify-center lg:gap-[92px]">
    <div>
      <h1 class="figure text-[42px] leading-[1.02] tracking-[-0.037em] sm:text-[56px]">
        Where should we send your money?
      </h1>
      <p class="mt-[18.5px] text-[19px] leading-[27px] text-muted">
        When an owner approves your receipt, this is what they use to pay you back.
      </p>
      <p class="mt-[27px] border-t border-outline pt-5 text-[17px] leading-[25px]">
        Members see your name and receipts. Only the owner of an org you’re in sees these payment details. If you run
        a public org, donors see your UPI ID when they pay.
      </p>
    </div>

    <form
      method="POST"
      action="?/save"
      {@attach form.enhance}
      novalidate
      class="self-start rounded-[24px] border border-line bg-white p-6 sm:px-8 sm:pt-[31px] sm:pb-[36px]"
    >
      <input type="hidden" name="form" value={form.key} />
      <input type="hidden" name="next" value={next} />
      <input type="hidden" name="method" value={method} />

      <label for="name" class={label}>Your name</label>
      <input id="name" name="name" autocomplete="name" maxlength={60} value={profile?.name ?? ""} class={field} />

      <Segmented
        class="mt-[22px]"
        label="How you get paid"
        value={method}
        onchange={(value) => (method = value)}
        options={[
          { value: "upi", label: "UPI" },
          { value: "bank", label: "Bank account" },
        ]}
      />
      <p class="mt-2 text-[15px] leading-6 text-muted">Add one or both. Owners can pay you with either.</p>

      <div hidden={method !== "upi"} class="mt-[19px]">
        <label for="upi_id" class={label}>UPI ID</label>
        <input
          id="upi_id"
          name="upi_id"
          inputmode="email"
          autocapitalize="none"
          autocomplete="off"
          spellcheck={false}
          placeholder="name@bank"
          value={details?.upi_id ?? ""}
          class={field}
        />
        <p class="mt-[5px] text-[15px] leading-6 text-muted">You’ll find it on your profile in any UPI app.</p>
      </div>

      <div hidden={method !== "bank"} class="mt-[17px] space-y-4">
        <div>
          <label for="account_name" class={label}>Name on the account</label>
          <input id="account_name" name="account_name" value={details?.account_name ?? ""} class={field} />
        </div>
        <div>
          <label for="account_number" class={label}>Account number</label>
          <input
            id="account_number"
            name="account_number"
            inputmode="numeric"
            autocomplete="off"
            value={details?.account_number ?? ""}
            class={field}
          />
        </div>
        <div>
          <label for="ifsc" class={label}>IFSC</label>
          <input
            id="ifsc"
            name="ifsc"
            autocapitalize="characters"
            autocomplete="off"
            spellcheck={false}
            placeholder="SBIN0001234"
            value={details?.ifsc ?? ""}
            class="{field} uppercase placeholder:normal-case"
          />
        </div>
      </div>

      <FormMessage state={form.state} class="mt-4" />
      <button name="intent" value="save" disabled={form.pending} class="{primary} {wide} mt-5 font-bold">
        {next === "/dashboard" ? "Save and go to dashboard" : "Save and continue"}
      </button>
      <p class="mt-[31px] text-center">
        <button name="intent" value="later" disabled={form.pending} class="link text-[17px] font-semibold">
          {details ? "Only save my name" : "I’ll add this later"}
        </button>
      </p>
    </form>
  </main>
</div>
