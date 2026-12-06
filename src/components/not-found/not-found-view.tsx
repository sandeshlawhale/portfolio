"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { NavLinks } from "@/constants/data";
import { useAppContext } from "@/context/AppContext";
import ThemeToggle from "@/components/theme/theme-toggle";

/** 404 as a failed shell command, with real places to go next. */
export default function NotFoundView() {
  const pathname = usePathname() || "/";
  const { openPalette } = useAppContext();
  const [mod, setMod] = useState("Ctrl");

  useEffect(() => {
    if (/Mac|iPhone|iPad/.test(navigator.userAgent)) setMod("⌘");
  }, []);

  return (
    <div className="flex min-h-svh w-full flex-col bg-bg text-ink">
      <header className="px-gutter flex items-center justify-between py-3">
        <Link href="/" className="flex min-h-11 items-center font-display text-lg font-bold tracking-tight">
          SL°<span className="sr-only">, home</span>
        </Link>
        <ThemeToggle />
      </header>

      <main id="content" className="px-gutter flex flex-1 flex-col justify-center gap-[clamp(28px,4vw,48px)] py-12">
        <p className="label-mono text-mutedText">Error 404</p>

        <div className="max-w-full overflow-x-auto rounded-xl border border-line bg-surface p-5 font-mono text-[clamp(13px,1.2vw,15px)] leading-relaxed">
          <p className="whitespace-nowrap">
            <span className="text-signal">guest@sandesh</span>
            <span className="text-mutedText">:~$</span> cd {pathname}
          </p>
          <p className="whitespace-nowrap text-mutedText">
            bash: cd: {pathname}: No such file or directory
          </p>
        </div>

        <h1 className="font-display-condensed text-[clamp(64px,13vw,240px)] font-bold uppercase leading-[0.84] tracking-[-0.05em]">
          Page not
          <br />
          <span className="text-signal">found.</span>
        </h1>

        <div className="grid gap-8 border-t border-line pt-6 md:grid-cols-[minmax(0,3fr)_minmax(0,7fr)] md:gap-6">
          <p className="label-mono text-mutedText">Try one of these</p>
          <div className="flex flex-col gap-6">
            <ul className="flex flex-wrap gap-2">
              {NavLinks.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="inline-flex h-11 items-center gap-2 rounded-full border border-line px-5 font-mono text-sm transition-colors hover:border-ink"
                  >
                    <span className="text-mutedText">cd</span> {l.href === "/" ? "~" : l.href}
                  </Link>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={openPalette}
              className="group inline-flex h-11 w-fit items-center gap-3 rounded-full bg-signal px-5 text-sm font-medium text-on-signal transition hover:brightness-110 cursor-pointer"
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
