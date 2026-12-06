"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useAppContext } from "@/context/AppContext";

/** sessionStorage key; the inline script in the root layout reads the same key before paint. */
export const BOOT_KEY = "booted";

const DURATION = 1400; // ms from first line to 100

const lines = (shift: string): [number, string, string][] => [
  // [time in ms it appears, status, text]
  [0, "", `Booting sandesh-lawhale (${shift} shift)`],
  [180, "OK", "Started fonts.service: Bricolage Grotesque, Geist Mono"],
  [420, "OK", "Mounted /work, /about, /contact"],
  [680, "OK", `Applied theme: ${shift}`],
  [930, "OK", "Reached target coffee.target"],
  [1180, "OK", "Started portfolio.service"],
];

/**
 * First visit of a session only: a short systemd-style boot log with a 00→100 counter.
 * Skippable with any key or click. Not shown at all when reduced motion is on or after the
 * first page of the session; the root layout hides it before paint in those cases.
 */
export default function BootLoader() {
  const { isPageLoading, finishPageLoading } = useAppContext();
  const [visible, setVisible] = useState(true);
  const [lineCount, setLineCount] = useState(0);
  const [shift, setShift] = useState("night");
  const done = useRef(false);
  const counter = useRef<HTMLSpanElement>(null);

  const finish = useCallback(() => {
    if (done.current) return;
    done.current = true;
    try {
      sessionStorage.setItem(BOOT_KEY, "1");
    } catch {}
    setVisible(false);
    // Let the page start its entrance while the curtain is still lifting
    setTimeout(finishPageLoading, 300);
  }, [finishPageLoading]);

  useEffect(() => {
    const root = document.documentElement;
    if (root.dataset.booted) {
      // Already booted this session, or reduced motion: no loader
      done.current = true;
      setVisible(false);
      finishPageLoading();
      return;
    }
    setShift(root.dataset.theme === "day" ? "day" : "night");

    const start = performance.now();
    const times = lines("night").map(([at]) => at);
    let raf = 0;
    let shownLines = 0;
    // The counter is written straight to the DOM; React only re-renders when a new log line appears
    const tick = (now: number) => {
      const t = now - start;
      if (counter.current) {
        counter.current.textContent = String(Math.min(100, Math.round((t / DURATION) * 100))).padStart(2, "0");
      }
      const n = times.filter((at) => t >= at).length;
      if (n !== shownLines) setLineCount((shownLines = n));
      if (t >= DURATION + 250) finish();
      else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const skip = () => finish();
    window.addEventListener("keydown", skip);
    window.addEventListener("pointerdown", skip);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", skip);
      window.removeEventListener("pointerdown", skip);
    };
  }, [finish, finishPageLoading]);

  const shown = lines(shift).slice(0, lineCount);

  return (
    <AnimatePresence onExitComplete={finishPageLoading}>
      {visible && isPageLoading && (
        <motion.div
          key="boot"
          className="boot-loader fixed inset-0 z-[9999] flex flex-col justify-between bg-bg px-gutter py-[clamp(20px,4vw,48px)] text-ink"
          role="status"
          aria-label="Loading"
          initial={{ clipPath: "inset(0% 0% 0% 0%)" }}
          exit={{ clipPath: "inset(0% 0% 100% 0%)", transition: { duration: 0.7, ease: [0.76, 0, 0.24, 1] } }}
        >
          <div className="label-mono flex items-center justify-between text-mutedText">
            <span className="text-ink">SL°</span>
            <span>Press any key to skip</span>
          </div>

          <ol className="font-mono text-[clamp(12px,1.1vw,14px)] leading-[1.9]" aria-hidden>
            {shown.map(([at, status, text]) => (
              <li key={at} className="flex gap-3">
                <span className="w-[6ch] shrink-0 text-mutedText">
                  {status ? (
                    <>
                      [<span className="text-signal">{` ${status} `}</span>]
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
            <span className="label-mono text-mutedText">systemctl start portfolio</span>
            <span
              ref={counter}
              className="font-display-condensed text-[clamp(96px,20vw,320px)] font-bold leading-[0.8] tracking-[-0.05em] tabular-nums"
            >
              00
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
