"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Fuse from "fuse.js";
import Lenis from "lenis";
import { toast } from "sonner";
import { ArrowUp, ArrowUpRight, CornerDownLeft, Copy, FileText, MoonStar, Search, SunMedium, Terminal } from "lucide-react";
import { searchIndex } from "@/constants/searchIndex";
import { HomeLink, MyData, SectionLinks } from "@/constants/data";
import { useAppContext } from "@/context/AppContext";
import { useShift } from "@/components/theme/use-shift";
import { goToSection, openLink, shortcutLabel } from "@/components/scroll/go-to-section";
import { navigate } from "@/components/transition/page-transition";
import { cn } from "@/lib/utils";

type Command = {
  id: string;
  group: "Pages" | "Actions" | "Results";
  title: string;
  hint?: string;
  icon?: React.ReactNode;
  run: () => void;
};

/**
 * ⌘K / Ctrl+K menu. With an empty query it is the site navigation (the top bar's sections,
 * with Home first, plus actions);
 * typing searches the site index. Arrow keys move, Enter runs, Escape closes.
 */
export default function CommandPalette() {
  const { isOpen, closePalette, openPalette, setAmongUsCount } = useAppContext();
  const { shift, toggle } = useShift();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const [mac, setMac] = useState(false);

  useEffect(() => {
    setMac(/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent));
  }, []);

  const fuse = useMemo(() => new Fuse(searchIndex, { keys: ["title", "content"], threshold: 0.3 }), []);

  const close = () => {
    setQuery("");
    closePalette();
    returnFocus.current?.focus?.();
  };

  const baseCommands: Command[] = useMemo(
    () => [
      {
        id: "page-top",
        group: "Pages" as const,
        title: "Home",
        hint: shortcutLabel(HomeLink.key, mac),
        icon: <ArrowUp className="size-4" aria-hidden />,
        run: () => goToSection("top", router),
      },
      ...SectionLinks.map((l) => ({
        id: `page-${l.id}`,
        group: "Pages" as const,
        title: l.title,
        hint: shortcutLabel(l.key, mac),
        icon: <ArrowUpRight className="size-4" aria-hidden />,
        run: () => openLink(l, router),
      })),
      {
        id: "copy-email",
        group: "Actions",
        title: "Copy email",
        hint: MyData.email,
        icon: <Copy className="size-4" aria-hidden />,
        run: () => {
          navigator.clipboard?.writeText(MyData.email);
          toast.success("Email copied");
        },
      },
      {
        id: "theme",
        group: "Actions",
        title: shift === "night" ? "Switch to day shift" : "Switch to night shift",
        hint: shift === "night" ? "Light theme" : "Dark theme",
        icon: shift === "night" ? <SunMedium className="size-4" aria-hidden /> : <MoonStar className="size-4" aria-hidden />,
        run: () => toggle(),
      },
      {
        id: "terminal",
        group: "Actions",
        title: "Open the terminal edition",
        hint: "New tab",
        icon: <Terminal className="size-4" aria-hidden />,
        run: () => window.open(MyData.retro, "_blank", "noopener"),
      },
    ],
    [router, shift, toggle, mac]
  );

  const commands: Command[] = useMemo(() => {
    const q = query.trim();
    if (!q) return baseCommands;
    const matchingBase = baseCommands.filter((c) => c.title.toLowerCase().includes(q.toLowerCase()));
    const results: Command[] = fuse.search(q).map(({ item }, i) => ({
      id: `result-${i}-${item.href}`,
      group: "Results",
      title: item.title,
      hint: item.content,
      icon: <FileText className="size-4" aria-hidden />,
      run: () => navigate(item.href, router),
    }));
    return [...matchingBase, ...results];
  }, [query, baseCommands, fuse, router]);

  // Global shortcut
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (isOpen) close();
        else {
          returnFocus.current = document.activeElement as HTMLElement;
          openPalette();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, openPalette]);

  // Opened from a button: remember it so focus goes back there on close
  useEffect(() => {
    if (isOpen) {
      if (!returnFocus.current) returnFocus.current = document.activeElement as HTMLElement;
      setActive(0);
      // On touch devices focusing the search box pops up the on-screen keyboard, so focus
      // the dialog itself instead; the visitor taps the box when they want to type.
      const touch = window.matchMedia("(pointer: coarse)").matches;
      requestAnimationFrame(() => (touch ? dialogRef.current : inputRef.current)?.focus());
    } else {
      returnFocus.current = null;
    }
  }, [isOpen]);

  // The list glides like the main page does (same easing), unless reduced motion is on.
  useEffect(() => {
    const wrapper = scrollRef.current;
    const content = listRef.current;
    if (!isOpen || !wrapper || !content) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ wrapper, content, autoRaf: true, lerp: 0.12 });
    return () => lenis.destroy();
  }, [isOpen]);

  // Among Us easter egg: typing "among us" sends a crewmate floating in (once per time it's typed)
  const typedAmongUs = useRef(false);
  useEffect(() => {
    const hit = query.toLowerCase().includes("among us");
    if (hit && !typedAmongUs.current) setAmongUsCount((c) => c + 6);
    typedAmongUs.current = hit;
  }, [query, setAmongUsCount]);

  useEffect(() => setActive(0), [query]);

  useEffect(() => {
    listRef.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const runAt = (i: number) => {
    const cmd = commands[i];
    if (!cmd) return;
    close();
    cmd.run();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      close();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => (commands.length ? (a + 1) % commands.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => (commands.length ? (a - 1 + commands.length) % commands.length : 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      runAt(active);
    } else if (e.key === "Tab") {
      e.preventDefault(); // keep focus in the dialog; arrows move the selection
    }
  };

  if (!isOpen) return null;

  let lastGroup = "";

  return (
    <div
      className="fixed inset-0 z-50 flex justify-center bg-black/50 px-4 pt-[14vh] backdrop-blur-sm"
      onMouseDown={(e) => e.target === e.currentTarget && close()}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label="Command menu"
        className="h-fit w-full max-w-xl overflow-hidden rounded-2xl outline-none border border-border bg-primary text-ink shadow-2xl"
        onKeyDown={onKeyDown}
      >
        <div className="flex items-center gap-3 border-b border-border px-4">
          <Search className="size-4 text-mutedText" aria-hidden />
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls="cmdk-list"
            aria-activedescendant={commands[active] ? `cmdk-${commands[active].id}` : undefined}
            aria-label="Search pages and actions"
            placeholder="Jump to a page, copy my email, search…"
            className="h-14 w-full bg-transparent text-base outline-none placeholder:text-mutedText"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <kbd className="font-mono text-[11px] text-mutedText [@media(pointer:coarse)]:hidden">Esc</kbd>
        </div>

        <div ref={scrollRef} className="scrollbar max-h-[min(60vh,420px)] overflow-y-auto">
          <ul id="cmdk-list" ref={listRef} role="listbox" aria-label="Commands" className="p-2">
            {commands.length === 0 && (
              <li className="px-3 py-8 text-center text-sm text-mutedText">Nothing found for “{query}”.</li>
            )}
            {commands.map((cmd, i) => {
              const showHeading = cmd.group !== lastGroup;
              lastGroup = cmd.group;
              return (
                <li key={cmd.id} role="presentation">
                  {showHeading && (
                    <p className="px-3 pb-1 pt-3 font-mono text-[11px] uppercase tracking-wider text-mutedText" aria-hidden>
                      {cmd.group}
                    </p>
                  )}
                  <div
                    id={`cmdk-${cmd.id}`}
                    role="option"
                    aria-selected={i === active}
                    data-index={i}
                    onMouseMove={() => setActive(i)}
                    onClick={() => runAt(i)}
                    className={cn(
                      "flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-3 py-2",
                      i === active ? "bg-ink/[0.07]" : ""
                    )}
                  >
                    <span className="text-mutedText">{cmd.icon}</span>
                    <span className="flex-1 truncate">{cmd.title}</span>
                    {cmd.hint && (
                      <span className="max-w-[45%] truncate font-mono text-[11px] text-mutedText">{cmd.hint}</span>
                    )}
                    {i === active && <CornerDownLeft className="size-3.5 text-mutedText" aria-hidden />}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
