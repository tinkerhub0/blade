<script lang="ts">
  import { Form, post } from "#lib/forms.svelte.ts";
  import { parseRupees } from "#lib/money.ts";
  import { extensions, prepareFile } from "#lib/prepare-file.ts";
  import { createClient } from "#lib/supabase/client.ts";
  import ReceiptFields from "./ReceiptFields.svelte";

  type Fixing = { id: string; amount: string; title: string; date: string; note: string; isPdf: boolean; url: string | null };

  let {
    org,
    userId,
    reviewer,
    holding,
    today,
    fixing,
  }: {
    org: { id: string; slug: string; name: string; isPublic: boolean };
    userId: string;
    /** First name of the owner who'll review it, or null when that's you. */
    reviewer: string | null;
    holding: number;
    today: string;
    fixing: Fixing | null;
  } = $props();

  const form = new Form("submit");
  let file = $state<File | null>(null);
  let preview = $state<string | null>(null);
  // svelte-ignore state_referenced_locally
  let amount = $state(fixing?.amount ?? "");
  // svelte-ignore state_referenced_locally
  let title = $state(fixing?.title ?? "");
  // svelte-ignore state_referenced_locally
  let date = $state(fixing ? fixing.date : today);
  let dragging = $state(false);
  let dateInput = $state<HTMLInputElement>();
  /** Where the current file already landed, so a retry doesn't upload it twice. */
  let uploaded: { file: File; path: string } | null = null;
  const fileId = $props.id();

  $effect(() => {
    const url = preview;
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  });

  /** Shows what's wrong without sending anything. */
  function refuse(error: string) {
    form.state = { error };
  }

  function pick(picked: File | undefined) {
    if (!picked) return;
    if (!extensions[picked.type]) return refuse("Use a photo (JPG, PNG or WebP) or a PDF.");
    if (picked.type === "application/pdf" && picked.size > 10 * 1024 * 1024) {
      return refuse("That PDF is over 10 MB. Try a smaller one.");
    }
    form.state = {};
    file = picked;
    preview = picked.type === "application/pdf" ? null : URL.createObjectURL(picked);
  }

  async function submit(event: SubmitEvent) {
    event.preventDefault();
    if (form.pending) return;
    if (!file && !fixing) return refuse("Add your receipt first.");
    if (!parseRupees(amount)) return refuse("Enter how much you spent.");
    if (!title.trim()) return refuse("Say what it was for.");
    // Phones don't ask for the date, so don't record one nobody saw.
    const askedForDate = dateInput?.offsetParent != null;
    form.state = {};
    form.pending = true;

    try {
      let path = "";
      if (file) {
        if (uploaded?.file !== file) {
          const ready = await prepareFile(file);
          const target = `${org.id}/${userId}/${crypto.randomUUID()}.${extensions[ready.type]}`;
          const { error } = await createClient()
            .storage.from("receipts")
            .upload(target, ready, { contentType: ready.type });
          if (error) {
            console.error("Upload failed", error);
            return refuse("The receipt didn't upload. Check your connection and try again.");
          }
          uploaded = { file, path: target };
        }
        path = uploaded.path;
      }
      const data = new FormData();
      data.set("form", form.key);
      data.set("org", org.id);
      data.set("amount", amount);
      data.set("title", title);
      data.set("date", (askedForDate ? date : fixing?.date) || "");
      data.set("path", path);
      data.set("fix", fixing?.id ?? "");
      await form.apply(await post("?/submit", data));
    } finally {
      form.pending = false;
    }
  }

  const image = $derived(preview ?? (!file && fixing && !fixing.isPdf ? fixing.url : null));
  const pdf = $derived(file ? (preview ? null : file.name) : fixing?.isPdf ? "Your PDF" : null);
  const chosen = $derived(image !== null || pdf !== null);
</script>

<form
  onsubmit={submit}
  novalidate
  class="flex flex-col max-sm:min-h-dvh sm:mt-7 sm:gap-8 lg:grid lg:grid-cols-[463.5fr_464fr]"
>
  <!-- Dropping a file is a shortcut. The file input below does the same for everyone. -->
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div
    ondragover={(event) => {
      event.preventDefault();
      dragging = true;
    }}
    ondragleave={() => (dragging = false)}
    ondrop={(event) => {
      event.preventDefault();
      dragging = false;
      pick(event.dataTransfer?.files[0]);
    }}
    class="relative flex flex-col items-center justify-center max-sm:-mx-5 max-sm:h-[300px] max-sm:bg-ink max-sm:text-white sm:mt-[3.5px] sm:h-[552.5px] sm:rounded-[20px] sm:border-2 sm:border-dashed sm:px-6 sm:pb-[14.5px] {dragging
      ? 'sm:border-crimson sm:bg-blush'
      : 'sm:border-field sm:bg-white'}"
  >
    <a
      href="/o/{org.slug}"
      aria-label="Back to {org.name}"
      class="absolute top-12 left-4 flex size-11 items-center justify-center rounded-full bg-white text-ink sm:hidden"
    >
      <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
        <path d="M4 4l12 12M16 4L4 16" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" />
      </svg>
    </a>

    {#if image}
      <img
        src={image}
        alt="Your receipt"
        class="min-h-0 object-contain max-sm:mb-5 max-sm:max-h-[220px] max-sm:max-w-[210px] sm:max-h-[440px] sm:max-w-full"
      />
    {:else}
      <label for={fileId} class="flex cursor-pointer flex-col items-center text-center">
        <svg width="96" height="128" viewBox="-2 -2 96 127.6" fill="none" aria-hidden="true" class="max-sm:h-[88px] max-sm:w-[66px]">
          <path
            d="M0 0h92v123.6l-11.5-8.8-11.5 8.8-11.5-8.8-11.5 8.8-11.5-8.8-11.5 8.8-11.5-8.8L0 123.6z"
            fill="var(--color-blush)"
            stroke="var(--color-crimson)"
            stroke-width="4"
            stroke-linejoin="round"
          />
          <path
            d="M46 32v54M26 51.8L46 32l20 19.8"
            stroke="var(--color-crimson)"
            stroke-width="7"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
        <span class="mt-4 text-[18px] leading-[30px] font-semibold break-all sm:mt-[27px] sm:text-[22px]">
          {pdf ?? "Add your receipt"}
        </span>
        {#if !pdf}
          <span class="text-[14.5px] text-lilac sm:text-[16px] sm:text-muted">Photo or PDF. Make sure the total is readable.</span>
        {/if}
      </label>
    {/if}

    <input
      id={fileId}
      type="file"
      aria-label="Receipt photo or PDF"
      accept={Object.keys(extensions).join(",")}
      onchange={(event) => pick(event.currentTarget.files?.[0])}
      class="mt-[17px] max-w-full text-[15px] font-medium file:mr-[5px] file:cursor-pointer file:rounded-[3px] file:border file:border-[#767676] file:bg-[#efefef] file:px-[7px] file:py-px file:font-[Arial,sans-serif] file:text-[15px] file:leading-[18.5px] file:text-black hover:file:bg-[#e5e5e5] max-sm:sr-only sm:w-[330px]"
    />
    <label
      for={fileId}
      class="cursor-pointer rounded-[12px] bg-white font-semibold text-ink sm:hidden {chosen
        ? 'absolute right-4 bottom-4 px-4 py-[11px] text-[15px]'
        : 'mt-4 px-5 py-[10px] text-[16px]'}"
    >
      {chosen ? "Retake" : "Take a photo or pick a file"}
    </label>
  </div>

  <ReceiptFields
    {org}
    {reviewer}
    {holding}
    {today}
    note={fixing?.note}
    bind:amount
    bind:title
    bind:date
    bind:dateInput
    error={form.state.error}
    pending={form.pending}
  />
</form>
