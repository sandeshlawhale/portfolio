"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { toast } from "sonner";
import { markFound } from "./found";
import ArcadeHud, { lastArcadeGame } from "./arcade-hud";

/**
 * Easter egg: ↑ ↑ ↓ ↓ ← → ← → B A replays the boot log in turbo (with a few lies in it), then
 * puts the site on a CRT monitor: scanlines, a vignette and a bit of colour fringing. The code
 * again switches it off the way an old TV does (the picture collapses to a line, then a dot)
 * and reboots in "boring mode". A reload switches it off too. While it's on, an arcade HUD keeps
 * score (arcade-hud.tsx); switching off is game over.
 */

const CODE = ["arrowup", "arrowup", "arrowdown", "arrowdown", "arrowleft", "arrowright", "arrowleft", "arrowright", "b", "a"];

const DURATION = 1100; // ms from first line to 100
const COLLAPSE = 750; // ms for the CRT switch-off

type Mode = "on" | "off";

// [time in ms it appears, status, text]
const LINES: Record<Mode, [number, string, string][]> = {
  on: [
    [0, "", "Rebooting sandesh-lawhale in turbo mode"],
    [110, "OK", "Overclocked CPU to 9001 MHz"],
    [250, "OK", "Loaded coffee.service (×3)"],
    [400, "OK", "Granted 30 extra lives"],
    [560, "FAIL", "sleep.target not found"],
    [720, "OK", "Started crt.service (1987 edition)"],
  ],
  off: [
    [0, "", "Rebooting sandesh-lawhale in boring mode"],
    [110, "OK", "Stopped crt.service"],
    [250, "OK", "Returned 30 extra lives"],
    [400, "OK", "Downclocked CPU to something sensible"],
    [560, "OK", "Found sleep.target (it was under the desk)"],
    [720, "OK", "Reached present-day.target"],
  ],
};

const crtIsOn = () => "crt" in document.documentElement.dataset;
const setCrt = (on: boolean) => {
  if (on) document.documentElement.dataset.crt = "";
  else delete document.documentElement.dataset.crt;
};
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function Konami() {
  const [boot, setBoot] = useState<Mode | null>(null);
  const [collapsing, setCollapsing] = useState(false);
  const [lineCount, setLineCount] = useState(0);
  const [crt, setCrtState] = useState(false); // drives the arcade HUD
  const counter = useRef<HTMLSpanElement>(null);
  const busy = useRef(false);

  const announce = useCallback((on: boolean, switchOff: () => void) => {
    if (on) {
      markFound("konami");
      toast("CRT mode on 📺", {
        description: "↑↑↓↓←→←→BA again to switch it off.",
        action: { label: "Switch off", onClick: switchOff },
      });
    } else {
      const game = lastArcadeGame();
      toast(`GAME OVER · score ${game.score.toLocaleString("en-IN")}`, {
        description: game.newHi
          ? `New high score! It's saved here for next time.`
          : `High score ${game.hi.toLocaleString("en-IN")}. CRT off, welcome back to the present.`,
      });
    }
  }, []);

  /** Switches CRT mode on or off, with the boot (and for "off", the TV collapse) unless motion is reduced. */
  const flip = useCallback(() => {
    if (busy.current) return;
    const mode: Mode = crtIsOn() ? "off" : "on";
    if (reducedMotion()) {
      setCrt(mode === "on");
      setCrtState(mode === "on");
      announce(mode === "on", flip);
      return;
    }
    busy.current = true;
    toast.dismiss(); // the reboot covers the screen; old toasts shouldn't sit on top of it
    if (mode === "off") setCollapsing(true);
    else setBoot("on");
  }, [announce]);
  const flipRef = useRef(flip);
  useEffect(() => {
    flipRef.current = flip;
  }, [flip]);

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
      flipRef.current();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // The TV switch-off, then the boring reboot behind it
  useEffect(() => {
    if (!collapsing) return;
    const id = setTimeout(() => setBoot("off"), COLLAPSE);
    return () => clearTimeout(id);
  }, [collapsing]);

  // The reboot: same shape as the real boot loader, faster and less honest
  useEffect(() => {
    if (!boot) return;
    const start = performance.now();
    let raf = 0;
    let shown = 0;
    const tick = (now: number) => {
      const t = now - start;
      if (counter.current) {
        counter.current.textContent = String(Math.min(100, Math.round((t / DURATION) * 100))).padStart(2, "0");
      }
      if (t > 60) setCollapsing(false); // the boot screen covers everything now
      const n = LINES[boot].filter(([at]) => t >= at).length;
      if (n !== shown) setLineCount((shown = n));
      if (t >= DURATION + 350) {
        setCrt(boot === "on");
        setCrtState(boot === "on");
        setBoot(null);
        setLineCount(0);
        busy.current = false;
        announce(boot === "on", flip);
      } else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [boot, announce, flip]);

  return (
    <>
      {crt && <ArcadeHud />}
      {/* Old-TV switch-off: the picture squeezes to a bright line, the line to a dot, the dot fades */}
      <AnimatePresence>
        {collapsing && (
          <motion.div key="crt-off" className="pointer-events-none fixed inset-0 z-[9999]" aria-hidden exit={{ opacity: 1 }}>
            <motion.div
              className="absolute inset-x-0 top-0 bg-black"
              initial={{ height: "0%" }}
              animate={{ height: "calc(50% - 1px)" }}
              transition={{ duration: 0.28, ease: [0.7, 0, 0.84, 0] }}
            />
            <motion.div
              className="absolute inset-x-0 bottom-0 bg-black"
              initial={{ height: "0%" }}
              animate={{ height: "calc(50% - 1px)" }}
              transition={{ duration: 0.28, ease: [0.7, 0, 0.84, 0] }}
            />
            <motion.div
              className="absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 bg-white shadow-[0_0_18px_4px_rgb(255_255_255/0.8)]"
              initial={{ scaleX: 1, opacity: 0 }}
              animate={{ scaleX: [1, 1, 0.004, 0.004], opacity: [0, 1, 1, 0] }}
              transition={{ duration: COLLAPSE / 1000, times: [0, 0.35, 0.72, 1], ease: "easeIn" }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {boot && (
          <motion.div
            key="turbo-boot"
            className="fixed inset-0 z-[9999] flex flex-col justify-between bg-bg px-gutter py-[clamp(20px,4vw,48px)] text-ink"
            role="status"
            aria-label={boot === "on" ? "Rebooting in turbo mode" : "Rebooting in boring mode"}
            initial={boot === "on" ? { clipPath: "inset(100% 0% 0% 0%)" } : { clipPath: "inset(0% 0% 0% 0%)", opacity: 0 }}
            animate={{ clipPath: "inset(0% 0% 0% 0%)", opacity: 1, transition: { duration: boot === "on" ? 0.35 : 0.12, ease: [0.76, 0, 0.24, 1] } }}
            exit={{ clipPath: "inset(0% 0% 100% 0%)", transition: { duration: 0.6, ease: [0.76, 0, 0.24, 1] } }}
          >
            <div className="label-mono flex items-center justify-between text-mutedText">
              <span className="text-ink">SL°</span>
              <span>↑↑↓↓←→←→BA</span>
            </div>

            <ol className="font-mono text-[clamp(12px,1.1vw,14px)] leading-[1.9]" aria-hidden>
              {LINES[boot].slice(0, lineCount).map(([at, status, text]) => (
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
              <span className="label-mono text-mutedText">systemctl start portfolio --{boot === "on" ? "turbo" : "boring"}</span>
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
    </>
  );
}
