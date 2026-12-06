"use client";

import { useCallback, useEffect, useState } from "react";
import { useTheme } from "next-themes";
import type { Shift } from "./theme-provider";

type Origin = { x: number; y: number };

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
      const next: Shift = shift === "night" ? "day" : "night";
      const apply = () => {
        // Set the attribute now so the transition snapshot sees the new theme;
        // next-themes persists the choice.
        document.documentElement.dataset.theme = next;
        setTheme(next);
      };

      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!document.startViewTransition || reduce) {
        apply();
        return;
      }

      const x = origin?.x ?? window.innerWidth / 2;
      const y = origin?.y ?? window.innerHeight / 2;
      const r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));

      document.startViewTransition(apply).ready.then(() => {
        document.documentElement.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
          { duration: 700, easing: "cubic-bezier(0.65, 0, 0.35, 1)", pseudoElement: "::view-transition-new(root)" }
        );
      });
    },
    [shift, setTheme]
  );

  return { shift, toggle, mounted };
}
