"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { SectionLinks } from "@/constants/data";
import { useAppContext } from "@/context/AppContext";
import { openLink } from "@/components/scroll/go-to-section";

/**
 * Fixed top bar. `mix-blend-difference` with white text keeps it legible over
 * any background, light or dark, without a solid strip.
 * Work, About and Contact open their pages; Experience and Lab jump to their home page sections.
 * On small screens the links hide and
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

  // A section link is a plain anchor on the home page so the smooth scroller glides to it;
  // elsewhere it goes to the home page and lands on the section.
  const onHome = pathname === "/";
  const hrefFor = ({ id, page }: { id: string; page?: string }) => page ?? (onHome ? `#${id}` : `/#${id}`);

  // Number keys 1–5 open the matching link.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement;
      if (["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName) || t.isContentEditable) return;
      const link = SectionLinks.find((n) => n.key === e.key);
      if (link) openLink(link, router);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [router]);

  return (
    <header className="fixed inset-x-0 top-0 z-40 flex items-center justify-between gap-4 px-gutter py-[18px] text-white mix-blend-difference">
      {/* On the home page the mark glides back up to the hero; elsewhere it goes home */}
      <Link href={onHome ? "#top" : "/"} className="font-display text-xl font-extrabold tracking-[-0.02em]">
        SL°<span className="sr-only"> Sandesh Lawhale, home</span>
      </Link>

      <nav aria-label="Primary" className="hidden md:block">
        <ul className="flex items-center gap-7 text-[17px]">
          {SectionLinks.map((link) => (
            <li key={link.id}>
              <Link
                href={hrefFor(link)}
                aria-current={link.page && pathname.startsWith(link.page) ? "page" : undefined}
                aria-keyshortcuts={link.key}
                className="relative inline-block py-2.5 after:absolute after:inset-x-0 after:bottom-1.5 after:h-px after:origin-right after:scale-x-0 after:bg-current after:transition-transform after:duration-[450ms] after:ease-out-expo hover:after:origin-left hover:after:scale-x-100"
              >
                {link.title}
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
