<script lang="ts" generics="T extends string">
  /** Two or more choices in one pill, like UPI / Bank account. */
  let {
    label,
    options,
    value,
    onchange,
    disabled,
    small,
    class: className = "",
  }: {
    label: string;
    options: { value: T; label: string }[];
    value: T;
    onchange: (value: T) => void;
    disabled?: boolean;
    small?: boolean;
    class?: string;
  } = $props();
</script>

<div role="group" aria-label={label} class="flex rounded-[14px] bg-mist p-1 {className}">
  {#each options as option (option.value)}
    <button
      type="button"
      aria-pressed={value === option.value}
      {disabled}
      onclick={() => onchange(option.value)}
      class="flex-1 rounded-[11px] font-semibold {small ? 'h-11 text-[16px]' : 'h-[46px] text-[17px]'} {value ===
      option.value
        ? 'bg-white'
        : 'hover:bg-white/40'}"
    >
      {option.label}
    </button>
  {/each}
</div>
