import { rupees } from "@/lib/money";

type Segment = { value: number; className: string };

/** The one thick bar per budget. Segments share the width by value; empty ones disappear. */
export function Bar({ segments, size, label }: { segments: Segment[]; size: "lg" | "md" | "preview" | "sm"; label: string }) {
  const shown = segments.filter((segment) => segment.value > 0);
  const shape = {
    lg: "h-[52px] gap-1 [&>*]:rounded-[4px] [&>:first-child]:rounded-l-[14px] [&>:last-child]:rounded-r-[14px]",
    md: "h-12 gap-1 [&>*]:rounded-[4px] [&>:first-child]:rounded-l-[14px] [&>:last-child]:rounded-r-[14px]",
    preview: "h-11 rounded-[14px] [&>*]:rounded-[14px]",
    sm: "h-[22px] gap-[3px] [&>*]:rounded-[3px] [&>:first-child]:rounded-l-[7px] [&>:last-child]:rounded-r-[7px]",
  }[size];
  return (
    <div role="img" aria-label={label} className={`flex w-full ${shape}`}>
      {shown.length === 0 && <div className="grow bg-mist" />}
      {shown.map((segment) => (
        <div
          key={segment.className}
          className={`bar-segment min-w-[6px] basis-0 ${segment.className}`}
          style={{ flexGrow: segment.value }}
        />
      ))}
    </div>
  );
}

type Budget = { spent: number; held: number; free: number };

export function BudgetBar({ spent, held, free, size }: Budget & { size: "lg" | "sm" }) {
  return (
    <Bar
      size={size}
      label={`${rupees(spent)} spent, ${rupees(held)} held as advances, ${rupees(free)} free to spend`}
      segments={[
        { value: spent, className: "bg-ink" },
        { value: held, className: "stripes" },
        { value: free, className: "bg-pink" },
      ]}
    />
  );
}

/** The big bar with an amount under each part, lined up with it when there's room. */
export function LabelledBudgetBar({ spent, held, free }: Budget) {
  const parts = [
    { value: spent, label: "Spent and approved" },
    { value: held, label: "Held as advances" },
    { value: free, label: "Free to spend" },
  ];
  return (
    <div>
      <BudgetBar size="lg" spent={spent} held={held} free={free} />
      <dl className="mt-3 flex gap-1">
        {parts.map((part) => (
          <div key={part.label} className="min-w-max basis-0 max-[374px]:min-w-min" style={{ flexGrow: part.value }}>
            {/* Padding goes in here because on the flex item it would throw off the widths. */}
            <div className="flex flex-col-reverse pr-3 pl-1">
              <dt className="mt-[3px] text-[13px] leading-5 text-muted sm:text-[15px]">{part.label}</dt>
              <dd className="text-[20px] leading-6 font-semibold">{rupees(part.value)}</dd>
            </div>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function Legend() {
  const items = [
    ["bg-ink", "Spent"],
    ["stripes-fine", "Held as advances"],
    ["bg-pink", "Free to spend"],
  ];
  return (
    <ul className="flex flex-wrap gap-x-[22px] gap-y-2 text-[15px] text-muted">
      {items.map(([swatch, label]) => (
        <li key={label} className="flex items-center gap-2">
          <span className={`size-[14px] rounded-[4px] ${swatch}`} />
          {label}
        </li>
      ))}
    </ul>
  );
}
