"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { NavLinks } from "@/constants/data";
import { useAppContext } from "@/context/AppContext";
import ThemeToggle from "@/components/theme/theme-toggle";
import NotFoundTerminal from "./not-found-terminal";

/** 404 as a failed shell command (one you can keep typing into), with real places to go next. */
export default function NotFoundView() {
  const pathname = usePathname() || "/";
  const { openPalette } = useAppContext();
  const [mod, setMod] = useState("Ctrl");

  useEffect(() => {
    if (/Mac|iPhone|iPad/.test(navigator.userAgent)) setMod("⌘");
  }, []);

  return (
    // Exactly one screen tall, so the page never scrolls; the terminal takes the room that's left and
    // scrolls inside itself. On very short screens (a phone on its side) the page may grow instead.
    <div className="flex min-h-svh w-full flex-col bg-bg text-ink [@media(min-height:540px)]:h-svh [@media(min-height:540px)]:overflow-hidden">
      <header className="px-gutter flex items-center justify-between py-3">
        <Link href="/" className="flex min-h-11 items-center font-display text-lg font-bold tracking-tight">
          SL°<span className="sr-only">, home</span>
        </Link>
        <ThemeToggle />
      </header>

      <main
        id="content"
        className="px-gutter flex min-h-0 flex-1 flex-col justify-center gap-[clamp(12px,2.4svh,40px)] py-[clamp(8px,3svh,48px)]"
      >
        <p className="label-mono text-mutedText">Error 404</p>

        <div className="flex min-h-[7.5rem] max-h-[22rem] flex-1 basis-0">
          <NotFoundTerminal pathname={pathname} />
        </div>

        {/* Sized by the screen's height as well as its width, so it always leaves room for the rest */}
        <h1 className="shrink-0 font-display-condensed text-[clamp(44px,min(13vw,16svh),240px)] font-bold uppercase leading-[0.84]">
          Page not
          <br />
          <span className="text-signal">found.</span>
        </h1>

        <div className="grid shrink-0 gap-3 border-t border-line pt-4 md:grid-cols-[minmax(0,3fr)_minmax(0,7fr)] md:gap-6 md:pt-6">
          <p className="label-mono text-mutedText">Try one of these</p>
          <div className="flex flex-wrap items-center gap-2">
            <ul className="flex flex-wrap gap-2">
              {NavLinks.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="inline-flex h-10 items-center md:h-11 gap-2 rounded-full border border-line px-5 font-mono text-sm transition-colors hover:border-ink"
                  >
                    <span className="text-mutedText">cd</span> {l.href === "/" ? "~" : l.href}
                  </Link>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={openPalette}
              className="group inline-flex h-10 w-fit items-center md:h-11 gap-3 rounded-full bg-signal px-5 text-sm font-medium text-on-signal transition hover:brightness-110 cursor-pointer"
            >
              Search everything
              <kbd className="font-mono text-xs opacity-80">{mod} K</kbd>
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
