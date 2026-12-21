/** The drawn receipt on the sign-in screen. Decoration, so it's hidden from screen readers. */
const lines = [
  ["Budget set", "5,000"],
  ["Donations", "+2,500"],
  ["Banner printing", "−850"],
  ["Extension boards", "−1,240"],
  ["Sticker sheets", "−600"],
];

/** Where each barcode stripe starts, across the 318px the receipt has between its margins. */
const stripes = [
  2, 12, 18, 32, 44, 50, 64, 78, 84, 98, 110, 124, 130, 144, 158, 164, 176, 190, 204, 210, 224, 236, 242, 256, 270, 276,
  290, 302, 312,
];

const dashes = "h-[2px] bg-[repeating-linear-gradient(90deg,#bcbbc8_0_4px,#0000_4px_6px)]";

export function ReceiptArt() {
  return (
    <div
      aria-hidden
      className="mb-[68px] w-[390px] rotate-[5deg] font-receipt drop-shadow-[0_22px_28px_rgb(29_27_46/0.32)]"
    >
      <div className="torn bg-white px-9 pt-[45px] pb-[57px] [--tooth:11px]">
        <p className="text-center text-[24px] leading-8 font-medium">MONSOON HACK</p>
        <p className="text-center text-[18px] leading-7 text-muted">8 to 21 December</p>
        <div className={`mt-[23px] mb-[24px] ${dashes}`} />
        <dl className="space-y-[14px] text-[18px] leading-[26px]">
          {lines.map(([what, amount]) => (
            <div key={what} className="flex justify-between">
              <dt>{what}</dt>
              <dd>{amount}</dd>
            </div>
          ))}
        </dl>
        <div className={`mt-6 ${dashes}`} />
        <p className="mt-[38px] flex items-baseline justify-between font-medium">
          <span className="text-[22px]">LEFT</span>
          <span className="text-[44px] leading-none tracking-[-0.03em]">
            {/* DM Mono has no rupee sign, so this picks the font it falls back to. */}
            <span className="font-[Consolas,Menlo,monospace] font-normal">₹</span>4,810
          </span>
        </p>
        <svg viewBox="0 0 318 65" className="mt-[42px] block w-full fill-ink">
          <path d={stripes.map((x) => `M${x} 0h4v65h-4z`).join("")} />
        </svg>
      </div>
    </div>
  );
}
