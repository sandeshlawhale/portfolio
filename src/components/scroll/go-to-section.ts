import { getPageLenis } from "./smooth-scroll";
import { navigate } from "@/components/transition/page-transition";

type Router = { push: (href: string) => void };

/**
 * The main link an Alt+1–6 press asks for (Option+1–5 on a Mac), or undefined. Read from the
 * physical key, since Option+digit types a symbol on a Mac; Ctrl+Alt is AltGr, so it's left alone.
 */
export function linkForShortcut<L extends { key: string }>(e: KeyboardEvent, links: L[]) {
  if (!e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return undefined;
  return links.find((l) => e.code === `Digit${l.key}`);
}

/** How a main link's shortcut is written: "Alt 1", or "⌥1" on a Mac. */
export const shortcutLabel = (key: string, mac: boolean) => (mac ? `⌥${key}` : `Alt ${key}`);

/** Opens one of the main links: its own page when it has one, otherwise its home page section. */
export function openLink(link: { id: string; page?: string }, router: Router) {
  if (link.page) {
    if (window.location.pathname !== link.page) navigate(link.page, router);
    return;
  }
  goToSection(link.id, router);
}

/**
 * Glide to a section of the home page ("top" is the hero). On the home page it uses the
 * page's smooth scroller, so it feels the same as scrolling by hand; on any other page it
 * goes to the home page and lands on the section.
 */
export function goToSection(id: string, router: Router) {
  const el = window.location.pathname === "/" ? document.getElementById(id) : null;
  if (!el) {
    navigate(id === "top" ? "/" : `/#${id}`, router);
    return;
  }
  const lenis = getPageLenis();
  if (lenis) {
    // The scroller is paused while the command menu is open; this runs as it closes.
    lenis.start();
    lenis.scrollTo(el); // the section's scroll-margin-top keeps it clear of the top bar
  } else {
    el.scrollIntoView({ behavior: "auto" });
  }
}
