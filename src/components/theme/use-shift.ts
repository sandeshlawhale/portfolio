"use client";

import { useCallback, useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { toast } from "sonner";
import type { Shift } from "./theme-provider";
import { POWER_CUT_EVENT } from "@/components/easter-egg/events";

type Origin = { x: number; y: number };

// Easter egg: flipping the shift over and over. 5 flips within a few seconds earns a comment,
// 10 trip the breaker (see PowerCut). Shared by every toggle on the page.
const SPAM_WINDOW = 5000;
const RAPID = 900; // ms: a flip this soon after the last one skips the circular reveal
let flips: number[] = [];
let running: ViewTransition | null = null;

// While the circular reveal plays, the browser sends every click to <html>, so the toggle can't be
// pressed again (and nobody can flip fast enough for the power cut). Catch those clicks: one on
// the spot where the toggle is cuts the reveal short and flips again.
let hitbox: DOMRect | null = null;
let flipAgain: ((origin: Origin) => void) | null = null;
let listening = false;
function onClickDuringReveal(e: MouseEvent) {
  if (!running || e.target !== document.documentElement) return;
  const r = hitbox;
  if (r && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) {
    flipAgain?.({ x: e.clientX, y: e.clientY });
  }
}
function countFlip() {
  const now = Date.now();
  flips = [...flips.filter((t) => now - t < SPAM_WINDOW), now];
  if (flips.length === 5) toast("Make up your mind 😵‍💫", { description: "Day shift, night shift, day shift…" });
  if (flips.length >= 10) {
    flips = [];
    window.dispatchEvent(new Event(POWER_CUT_EVENT));
    return true;
  }
  return false;
}

/**
 * Current shift (theme) plus a toggle that plays a circular reveal from `origin`
 * using the View Transitions API. Falls back to an instant switch when the API is
 * missing or the person prefers reduced motion.
 */
export function useShift() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const shift: Shift = mounted && resolvedTheme === "day" ? "day" : "night";

  const toggle = useCallback(
    (origin?: Origin) => {
      const rapid = flips.length > 0 && Date.now() - flips[flips.length - 1] < RAPID;
      if (countFlip()) return; // the breaker tripped: no theme change this time
      // Read the live theme: quick flips can land before React has re-rendered with the last one
      const next: Shift = document.documentElement.dataset.theme === "day" ? "night" : "day";
      const apply = () => {
        // Set the attribute now so the transition snapshot sees the new theme;
        // next-themes persists the choice.
        document.documentElement.dataset.theme = next;
        setTheme(next);
      };

      if (origin) {
        // (mid-reveal the point hits <html>, so keep the box we had)
        hitbox = document.elementFromPoint(origin.x, origin.y)?.closest("button")?.getBoundingClientRect() ?? hitbox;
      }
      // Rapid flipping switches instantly (it reads as flickering lights), cutting short any reveal
      // still playing so the page stays responsive
      running?.skipTransition();
      running = null;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!document.startViewTransition || reduce || rapid) {
        apply();
        return;
      }

      const x = origin?.x ?? window.innerWidth / 2;
      const y = origin?.y ?? window.innerHeight / 2;
      const r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));

      const transition = document.startViewTransition(apply);
      running = transition;
      const done = () => {
        if (running === transition) running = null;
      };
      transition.finished.then(done, done);
      transition.ready
        .then(() => {
          document.documentElement.animate(
            { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
            { duration: 700, easing: "cubic-bezier(0.65, 0, 0.35, 1)", pseudoElement: "::view-transition-new(root)" }
          );
        })
        // A quick second flip skips this transition; the theme still changes, so nothing to do
        .catch(() => {});
    },
    [setTheme]
  );

  useEffect(() => {
    flipAgain = toggle;
    if (!listening) {
      listening = true;
      window.addEventListener("click", onClickDuringReveal, true);
    }
  }, [toggle]);

  return { shift, toggle, mounted };
}
