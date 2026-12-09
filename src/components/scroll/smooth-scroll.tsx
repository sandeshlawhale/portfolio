"use client";

import { useEffect, useRef } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { useAppContext } from "@/context/AppContext";

/** The page's smooth scroller, when one is running (null with reduced motion). */
let pageLenis: Lenis | null = null;
export const getPageLenis = () => pageLenis;

/**
 * Smooths mouse-wheel scrolling on the public pages. Touch scrolling stays native, and it
 * is off entirely when the visitor asks for reduced motion. Paused while the command menu
 * or the boot loader is open.
 */
export default function SmoothScroll() {
  const { isOpen, isPageLoading } = useAppContext();
  const lenis = useRef<Lenis | null>(null);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const start = () => {
      lenis.current?.destroy();
      lenis.current = media.matches
        ? null
        : new Lenis({
            autoRaf: true,
            lerp: 0.12,
            // In-page links (#about, Back to top) glide too. Lenis already honours each target's
            // scroll-margin-top (5rem for every [id], see globals.css), which clears the top bar.
            anchors: true,
            // Let lists that scroll on their own (command menu results, code blocks) keep the wheel
            prevent: (node) => node.closest?.("[cmdk-list], [role='listbox'], pre, [data-lenis-prevent]") !== null,
          });
      pageLenis = lenis.current;
    };
    start();
    media.addEventListener("change", start);
    return () => {
      media.removeEventListener("change", start);
      lenis.current?.destroy();
      lenis.current = null;
      pageLenis = null;
    };
  }, []);

  useEffect(() => {
    const l = lenis.current;
    if (!l) return;
    if (isOpen || isPageLoading) l.stop();
    else l.start();
  }, [isOpen, isPageLoading]);

  return null;
}
