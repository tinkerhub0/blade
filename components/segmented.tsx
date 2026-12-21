"use client";

/** Two or more choices in one pill, like UPI / Bank account. */
export function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
  disabled,
  small,
  className = "",
}: {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  disabled?: boolean;
  small?: boolean;
  className?: string;
}) {
  return (
    <div role="group" aria-label={label} className={`flex rounded-[14px] bg-mist p-1 ${className}`}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          disabled={disabled}
          onClick={() => onChange(option.value)}
          className={`flex-1 rounded-[11px] font-semibold ${small ? "h-11 text-[16px]" : "h-[46px] text-[17px]"} ${
            value === option.value ? "bg-white" : "hover:bg-white/40"
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
