"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { NavLinks } from "@/constants/data";
import { useAppContext } from "@/context/AppContext";
import ThemeToggle from "@/components/theme/theme-toggle";
import { cn } from "@/lib/utils";

const isActive = (pathname: string, href: string) =>
  href === "/" ? pathname === "/" : pathname.startsWith(href);

/**
 * Fixed top bar. `mix-blend-difference` with white text keeps it legible over
 * any background, light or dark, without a solid strip.
 * On small screens the links hide and "Menu" (the command menu) is the navigation.
 */
const TopBar = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { openPalette } = useAppContext();
  const [shortcut, setShortcut] = useState("Ctrl K");

  useEffect(() => {
    if (/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)) setShortcut("⌘K");
  }, []);

  // Number keys 1–4 jump between pages (kept from the old sidebar).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement;
      if (["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName) || t.isContentEditable) return;
      const link = NavLinks.find((n) => n.key === e.key);
      if (link) router.push(link.href);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [router]);

  return (
    <header className="fixed inset-x-0 top-0 z-40 flex items-center justify-between gap-4 px-[clamp(20px,4vw,56px)] py-3 text-white mix-blend-difference">
      <Link
        href="/"
        className="font-display text-xl font-extrabold tracking-tight py-2"
      >
        SL°<span className="sr-only"> Sandesh Lawhale, home</span>
      </Link>

      <nav aria-label="Primary" className="hidden md:block">
        <ul className="flex items-center gap-7 text-sm">
          {NavLinks.map(({ href, title, key }) => {
            const active = isActive(pathname, href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  aria-keyshortcuts={key}
                  className={cn(
                    "relative inline-block py-2.5 transition-opacity",
                    "after:absolute after:inset-x-0 after:bottom-1.5 after:h-px after:bg-current after:origin-right after:scale-x-0 after:transition-transform after:duration-500 after:ease-out-expo",
                    "hover:after:origin-left hover:after:scale-x-100",
                    active ? "after:scale-x-100" : "opacity-70 hover:opacity-100"
                  )}
                >
                  {title}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="flex items-center gap-2">
        <ThemeToggle />
        <button
          type="button"
          onClick={openPalette}
          aria-haspopup="dialog"
          aria-keyshortcuts="Control+K Meta+K"
          className="inline-flex h-11 items-center gap-2 rounded-full border border-current/30 px-4 text-sm transition-colors hover:border-current cursor-pointer"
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
