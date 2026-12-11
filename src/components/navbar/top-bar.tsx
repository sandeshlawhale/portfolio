"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { HomeLink, SectionLinks } from "@/constants/data";
import { useAppContext } from "@/context/AppContext";
import { linkForShortcut, openLink } from "@/components/scroll/go-to-section";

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
  const { isOpen, openPalette, closePalette } = useAppContext();
  const [mac, setMac] = useState(false);

  useEffect(() => {
    setMac(/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent));
  }, []);

  // A section link is a plain anchor on the home page so the smooth scroller glides to it;
  // elsewhere it goes to the home page and lands on the section.
  const onHome = pathname === "/";
  const hrefFor = ({ id, page }: { id: string; page?: string }) => page ?? (onHome ? `#${id}` : `/#${id}`);

  // Alt+1 goes home and Alt+2–6 open the main links (Option on a Mac), from anywhere, the Menu
  // included. A modifier keeps them from firing while typing or by a stray key press.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const link = linkForShortcut(e, [HomeLink, ...SectionLinks]);
      if (!link) return;
      e.preventDefault();
      if (isOpen) closePalette();
      openLink(link, router);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [router, isOpen, closePalette]);

  const isCurrent = (page?: string) => !!page && (pathname === page || pathname.startsWith(`${page}/`));

  return (
    <header data-topbar className="fixed inset-x-0 top-0 z-40 flex items-center justify-between gap-4 px-gutter py-[18px] text-white mix-blend-difference">
      {/* On the home page the mark glides back up to the hero; elsewhere it goes home */}
      <Link
        href={onHome ? "#top" : "/"}
        aria-keyshortcuts={`Alt+${HomeLink.key}`}
        className="group/link relative font-display text-xl font-extrabold tracking-[-0.02em]"
      >
        SL°<span className="sr-only"> Sandesh Lawhale, home</span>
        <ShortcutTip keyName={HomeLink.key} mac={mac} align="start" />
      </Link>

      <nav aria-label="Primary" className="hidden md:block">
        <ul className="flex items-center gap-7 text-[17px]">
          {SectionLinks.map((link) => (
            <li key={link.id}>
              <Link
                href={hrefFor(link)}
                aria-current={isCurrent(link.page) ? "page" : undefined}
                aria-keyshortcuts={`Alt+${link.key}`}
                className="group/link relative inline-block py-2.5 after:absolute after:inset-x-0 after:bottom-1.5 after:h-px after:origin-right after:scale-x-0 after:bg-current after:transition-transform after:duration-[450ms] after:ease-out-expo hover:after:origin-left hover:after:scale-x-100 aria-[current=page]:after:scale-x-100"
              >
                {link.title}
                <ShortcutTip keyName={link.key} mac={mac} />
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
            {mac ? "⌘K" : "Ctrl K"}
          </span>
        </button>
      </div>
    </header>
  );
};

/**
 * The keyboard shortcut for a top bar link, shown as two small keycaps under it after a short
 * hover (600ms, so it doesn't flash while the mouse passes), or at once on keyboard focus. It lives inside the blended bar, so its white pill reads as
 * the opposite of the page: a light pill at night and a dark one by day, like the rest of the bar.
 * Screen readers get the shortcut from the link's aria-keyshortcuts instead.
 */
const ShortcutTip = ({ keyName, mac, align = "center" }: { keyName: string; mac: boolean; align?: "center" | "start" }) => (
  <span
    aria-hidden
    className={`pointer-events-none absolute top-full z-10 mt-1.5 hidden translate-y-1 items-center gap-1 whitespace-nowrap rounded-[7px] bg-white p-1 pl-2 font-mono text-[10.5px] font-medium uppercase leading-none tracking-[0.08em] text-black opacity-0 shadow-[0_6px_20px_rgba(0,0,0,0.25)] transition duration-200 ease-out before:absolute before:-top-[3px] before:size-2 before:rotate-45 before:rounded-[1px] before:bg-white group-hover/link:translate-y-0 group-hover/link:opacity-100 group-hover/link:delay-[600ms] group-focus-visible/link:translate-y-0 group-focus-visible/link:opacity-100 [@media(hover:hover)]:flex ${
      align === "start" ? "left-0 before:left-3" : "left-1/2 -translate-x-1/2 before:left-1/2 before:-translate-x-1/2"
    }`}
  >
    <span className="mr-0.5 text-black/55">Press</span>
    <kbd className="rounded-[4px] border border-black/20 bg-black/[0.04] px-[5px] py-[3px] font-mono">{mac ? "⌥" : "Alt"}</kbd>
    <kbd className="rounded-[4px] border border-black/20 bg-black/[0.04] px-[5px] py-[3px] font-mono">{keyName}</kbd>
  </span>
);

export default TopBar;
