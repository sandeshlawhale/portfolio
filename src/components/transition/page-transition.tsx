"use client";

import { useCallback, useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAppContext } from "@/context/AppContext";
import { getPageLenis } from "@/components/scroll/smooth-scroll";

/*
 * Page transition for the public pages, in two halves:
 *   cover:  a veil in the opposite colour rises from the bottom while the old page drifts up
 *           behind it, so nothing on screen changes until it is fully hidden;
 *   reveal: the route changes under the veil, then the veil lifts off the top while the new
 *           page slides up into place and its own entrance animations start.
 * Internal link clicks are caught in one place; code that navigates itself uses `navigate()`.
 */

const EASE_IN_OUT = "cubic-bezier(0.76, 0, 0.24, 1)";
const COVER_MS = 700;
const REVEAL_MS = 850;
/** How far the page drifts while the veil passes over it. */
const DRIFT = "12vh";
/** Paths that are not part of the public site, and so get a plain navigation. */
const PLAIN = /^\/(admin|login|api)(\/|$)/;

type Router = { push: (href: string) => void };

/** Set while the transition is mounted: starts it, or returns false when a plain navigation fits better. */
let startTransition: ((href: string) => boolean) | null = null;

/** Go to `href` with the page transition when it applies, or a plain router push when not. */
export function navigate(href: string, router: Router) {
  if (!startTransition?.(href)) router.push(href);
}

// A frame, or 100ms if frames are paused (a background tab), so the reveal never stalls
const nextFrame = () =>
  new Promise<void>((r) => {
    requestAnimationFrame(() => r());
    setTimeout(r, 100);
  });
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export default function PageTransition() {
  const router = useRouter();
  const pathname = usePathname();
  const { startPageLoading, finishPageLoading } = useAppContext();
  const veil = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const busy = useRef(false);
  const arrival = useRef<{ from: string; done: () => void } | null>(null);

  // The new route has rendered once its path shows up here
  useEffect(() => {
    const a = arrival.current;
    if (a && pathname !== a.from) {
      arrival.current = null;
      a.done();
    }
  }, [pathname]);

  const run = useCallback(
    async (url: URL) => {
      const el = veil.current;
      const page = document.getElementById("content");
      if (!el) return;
      busy.current = true;
      const href = url.pathname + url.search + url.hash;
      router.prefetch(url.pathname + url.search);
      if (label.current) label.current.textContent = `cd ${url.pathname}`;

      // Cover: veil up from the bottom, page drifting up behind it
      el.style.pointerEvents = "auto";
      const cover = el.animate([{ clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)" }], {
        duration: COVER_MS,
        easing: EASE_IN_OUT,
        fill: "forwards",
      });
      const drift = page?.animate([{ transform: "none" }, { transform: `translate3d(0, -${DRIFT}, 0)` }], {
        duration: COVER_MS,
        easing: EASE_IN_OUT,
        fill: "forwards",
      });
      await cover.finished;

      // Swap the page while nothing is visible: hold entrances, jump to the top, change route
      startPageLoading();
      const lenis = getPageLenis();
      lenis?.reset();
      window.scrollTo({ top: 0, behavior: "instant" });
      const arrived = new Promise<void>((done) => (arrival.current = { from: window.location.pathname, done }));
      router.push(href, { scroll: false });
      // On a slow connection the veil says where it is going, so a long wait doesn't look frozen
      let hint: Animation | undefined;
      const slow = setTimeout(() => {
        hint = label.current?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, fill: "forwards" });
      }, 250);
      // Give up waiting after a while so a failed navigation never leaves the screen covered
      await Promise.race([arrived, wait(10000)]);
      clearTimeout(slow);
      arrival.current = null;
      await nextFrame();
      await nextFrame();
      // Drop the exit drift before measuring anything on the new page
      drift?.cancel();

      // Landing on a section of the page (/#work): place it under the top bar before revealing
      if (url.hash.length > 1) {
        const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
        if (target) window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - 80, behavior: "instant" });
      }
      lenis?.reset();

      // Reveal: veil off the top, new page rising into place with it (same curve, a touch longer,
      // so the rise is still visible once the veil has cleared)
      page?.animate([{ transform: `translate3d(0, ${DRIFT}, 0)` }, { transform: "none" }], {
        duration: REVEAL_MS + 250,
        easing: EASE_IN_OUT,
      });
      cover.cancel();
      const reveal = el.animate([{ clipPath: "inset(0% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 100% 0%)" }], {
        duration: REVEAL_MS,
        easing: EASE_IN_OUT,
      });
      // Let the page's own entrance start while the veil is still lifting, as after the boot loader
      setTimeout(finishPageLoading, REVEAL_MS * 0.35);
      el.style.pointerEvents = "none";
      await reveal.finished.catch(() => {});
      hint?.cancel();
      busy.current = false;
    },
    [router, startPageLoading, finishPageLoading]
  );

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    startTransition = (href) => {
      if (busy.current) return true; // one at a time; a second click during a transition is ignored
      if (reduced.matches) return false;
      const url = new URL(href, window.location.href);
      const here = window.location;
      if (url.origin !== here.origin) return false;
      if (url.pathname === here.pathname) return false; // same page: anchors and query changes stay as they are
      if (PLAIN.test(url.pathname) || PLAIN.test(here.pathname)) return false;
      void run(url);
      return true;
    };

    // Catch clicks on internal links before Next's <Link> handles them
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a || !a.href || a.hasAttribute("download") || a.dataset.noTransition !== undefined) return;
      if (a.target && a.target !== "_self") return;
      if (startTransition?.(a.href)) e.preventDefault();
    };
    window.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("click", onClick, true);
      startTransition = null;
    };
  }, [run]);

  return (
    <div
      ref={veil}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[70] bg-ink"
      style={{ clipPath: "inset(100% 0% 0% 0%)" }}
    >
      <span ref={label} className="label-mono px-gutter absolute inset-x-0 bottom-[clamp(20px,4vw,48px)] text-bg opacity-0" />
    </div>
  );
}
