"use client";

import { SHIFTS, useWorkShift } from "./work-shift";

/** What Sandesh is doing right now and when a reply is likely, from his local time. */
export default function ShiftStatus() {
  const shift = useWorkShift();
  const s = shift ? SHIFTS[shift] : null;

  return (
    <div className="mt-10 min-h-[164px] border-t border-line pt-5" aria-live="polite">
      {s && (
        <div key={shift} className="animate-in fade-in slide-in-from-bottom-2 duration-500">
          <span className="label-mono flex items-center gap-2.5 text-ink">
            <span className="live-dot" aria-hidden />
            {s.name}
          </span>
          <p
            className="font-display mt-3.5 text-[clamp(24px,2.4vw,34px)] font-medium leading-[1.1] tracking-[-0.02em] text-balance"
            style={{ fontVariationSettings: '"wdth" 90, "opsz" 72' }}
          >
            {s.lead} <span className="text-signal">{s.accent}</span>
          </p>
          <p className="mt-2.5 text-[15px] text-mutedText">{s.note}</p>
        </div>
      )}
    </div>
  );
}
