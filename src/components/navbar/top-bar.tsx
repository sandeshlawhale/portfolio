"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAppContext } from "@/context/AppContext";

/** Sections of the home page, in page order. Number keys 1–5 jump to them. */
const SECTION_LINKS = [
  { id: "work", title: "Work" },
  { id: "experience", title: "Experience" },
  { id: "about", title: "About" },
  { id: "lab", title: "Lab" },
  { id: "contact", title: "Contact" },
].map((l, i) => ({ ...l, key: String(i + 1) }));

/**
 * Fixed top bar. `mix-blend-difference` with white text keeps it legible over
 * any background, light or dark, without a solid strip.
 * The links jump to sections of the home page; on small screens they hide and
 * "Menu" (the command menu, which also holds the day/night switch) is the navigation.
 */
const TopBar = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { openPalette } = useAppContext();
  const [shortcut, setShortcut] = useState("Ctrl K");

  useEffect(() => {
    if (/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)) setShortcut("⌘K");
  }, []);

  // On the home page the links are plain anchors so the smooth scroller glides to them;
  // elsewhere they go to the home page and land on the section.
  const onHome = pathname === "/";
  const hrefFor = (id: string) => (onHome ? `#${id}` : `/#${id}`);

  // Number keys 1–5 jump to the matching section.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement;
      if (["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName) || t.isContentEditable) return;
      const link = SECTION_LINKS.find((n) => n.key === e.key);
      if (!link) return;
      const target = onHome ? document.getElementById(link.id) : null;
      if (target) target.scrollIntoView({ behavior: "smooth" });
      else router.push(`/#${link.id}`);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [router, onHome]);

  return (
    <header className="fixed inset-x-0 top-0 z-40 flex items-center justify-between gap-4 px-gutter py-[18px] text-white mix-blend-difference">
      <Link href="/" className="font-display text-xl font-extrabold tracking-[-0.02em]">
        SL°<span className="sr-only"> Sandesh Lawhale, home</span>
      </Link>

      <nav aria-label="Primary" className="hidden md:block">
        <ul className="flex items-center gap-7 text-[17px]">
          {SECTION_LINKS.map(({ id, title, key }) => (
            <li key={id}>
              <Link
                href={hrefFor(id)}
                aria-keyshortcuts={key}
                className="relative inline-block py-2.5 after:absolute after:inset-x-0 after:bottom-1.5 after:h-px after:origin-right after:scale-x-0 after:bg-current after:transition-transform after:duration-[450ms] after:ease-out-expo hover:after:origin-left hover:after:scale-x-100"
              >
                {title}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={openPalette}
          aria-label="Open command menu"
          aria-haspopup="dialog"
          aria-keyshortcuts="Control+K Meta+K"
          className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full border border-current/30 px-3.5 text-[17px] transition-colors duration-200 hover:border-current"
        >
          Menu
          <span className="hidden font-mono text-[11px] opacity-70 sm:inline" aria-hidden>
            {shortcut}
          </span>
        </button>
      </div>
    </header>
  );
};

export default TopBar;
