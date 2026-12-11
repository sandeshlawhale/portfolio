"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { toast } from "sonner";

/**
 * Easter egg: ↑ ↑ ↓ ↓ ← → ← → B A replays the boot log in turbo (with a few lies in it), then
 * puts the site on a CRT monitor: scanlines, a vignette and a bit of colour fringing. The code
 * again switches it off; so does a reload.
 */

const CODE = ["arrowup", "arrowup", "arrowdown", "arrowdown", "arrowleft", "arrowright", "arrowleft", "arrowright", "b", "a"];

const DURATION = 1100; // ms from first line to 100

// [time in ms it appears, status, text]
const LINES: [number, string, string][] = [
  [0, "", "Rebooting sandesh-lawhale in turbo mode"],
  [110, "OK", "Overclocked CPU to 9001 MHz"],
  [250, "OK", "Loaded coffee.service (×3)"],
  [400, "OK", "Granted 30 extra lives"],
  [560, "FAIL", "sleep.target not found"],
  [720, "OK", "Started crt.service (1987 edition)"],
];

const setCrt = (on: boolean) => {
  if (on) document.documentElement.dataset.crt = "";
  else delete document.documentElement.dataset.crt;
};

function announce(on: boolean) {
  if (on) {
    toast("CRT mode on 📺", {
      description: "↑↑↓↓←→←→BA again to switch it off.",
      action: { label: "Switch off", onClick: () => setCrt(false) },
    });
  } else {
    toast("CRT off. Welcome back to the present.");
  }
}

export default function Konami() {
  const [booting, setBooting] = useState(false);
  const [lineCount, setLineCount] = useState(0);
  const counter = useRef<HTMLSpanElement>(null);

  // Listen for the code, outside text fields
  useEffect(() => {
    let at = 0;
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      const key = e.key.toLowerCase();
      at = key === CODE[at] ? at + 1 : key === CODE[0] ? 1 : 0;
      if (at < CODE.length) return;
      at = 0;
      if ("crt" in document.documentElement.dataset) {
        setCrt(false);
        announce(false);
      } else if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setCrt(true);
        announce(true);
      } else {
        setBooting(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // The turbo boot: same shape as the real boot loader, faster and less honest
  useEffect(() => {
    if (!booting) return;
    const start = performance.now();
    let raf = 0;
    let shown = 0;
    const tick = (now: number) => {
      const t = now - start;
      if (counter.current) {
        counter.current.textContent = String(Math.min(100, Math.round((t / DURATION) * 100))).padStart(2, "0");
      }
      const n = LINES.filter(([at]) => t >= at).length;
      if (n !== shown) setLineCount((shown = n));
      if (t >= DURATION + 350) {
        setCrt(true);
        setBooting(false);
        setLineCount(0);
        announce(true);
      } else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [booting]);

  return (
    <AnimatePresence>
      {booting && (
        <motion.div
          key="turbo-boot"
          className="fixed inset-0 z-[9999] flex flex-col justify-between bg-bg px-gutter py-[clamp(20px,4vw,48px)] text-ink"
          role="status"
          aria-label="Rebooting in turbo mode"
          initial={{ clipPath: "inset(100% 0% 0% 0%)" }}
          animate={{ clipPath: "inset(0% 0% 0% 0%)", transition: { duration: 0.35, ease: [0.76, 0, 0.24, 1] } }}
          exit={{ clipPath: "inset(0% 0% 100% 0%)", transition: { duration: 0.6, ease: [0.76, 0, 0.24, 1] } }}
        >
          <div className="label-mono flex items-center justify-between text-mutedText">
            <span className="text-ink">SL°</span>
            <span>↑↑↓↓←→←→BA</span>
          </div>

          <ol className="font-mono text-[clamp(12px,1.1vw,14px)] leading-[1.9]" aria-hidden>
            {LINES.slice(0, lineCount).map(([at, status, text]) => (
              <li key={at} className="flex gap-3">
                <span className="w-[6ch] shrink-0 text-mutedText">
                  {status ? (
                    <>
                      [<span className={status === "OK" ? "text-signal" : "text-red-500"}>{status === "OK" ? " OK " : status}</span>]
                    </>
                  ) : (
                    `[${(at / 1000).toFixed(3)}]`.padStart(7, " ")
                  )}
                </span>
                <span className="truncate">{text}</span>
              </li>
            ))}
            <li className="flex gap-3">
              <span className="w-[6ch] shrink-0" />
              <span className="inline-block h-[1.1em] w-[0.6em] translate-y-[0.2em] animate-pulse bg-ink" />
            </li>
          </ol>

          <div className="flex items-end justify-between gap-6">
            <span className="label-mono text-mutedText">systemctl start portfolio --turbo</span>
            <span
              ref={counter}
              className="font-display-condensed text-[clamp(96px,20vw,320px)] font-bold leading-[0.8] tabular-nums"
            >
              00
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
