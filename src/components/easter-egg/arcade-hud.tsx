"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

/**
 * Easter egg, part of CRT mode (konami.tsx): an arcade HUD across the top of the screen.
 * Every link or button clicked is a coin (+100), every section scrolled into view for the first
 * time clears a stage (+500), and finding an easter egg meanwhile is a secret (+1000). The score
 * starts at zero each time CRT mode switches on and is lost when it switches off; the high score
 * stays in this browser.
 */

const HI_KEY = "sl:crt-hiscore";
const COIN = 100;
const STAGE = 500;
const SECRET = 1000;

type Pop = { id: number; x: number; y: number; text: string };

// The last game, for the "game over" toast when CRT mode switches off
let lastGame = { score: 0, hi: 0, newHi: false };
export const lastArcadeGame = () => lastGame;

const readHi = () => {
  try {
    return Number(localStorage.getItem(HI_KEY)) || 0;
  } catch {
    return 0;
  }
};

const pad = (n: number) => String(n).padStart(6, "0");

export default function ArcadeHud() {
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const [score, setScore] = useState(0);
  const [shown, setShown] = useState(0); // counts up to the score
  const [hi, setHi] = useState(0);
  const [coins, setCoins] = useState(0);
  const [pops, setPops] = useState<Pop[]>([]);
  const [newHi, setNewHi] = useState(false);
  const startHi = useRef(0);
  const cleared = useRef(new Set<string>());
  const nextPop = useRef(0);

  // A new game each time CRT mode switches on
  useEffect(() => {
    startHi.current = readHi();
    setHi(startHi.current);
    lastGame = { score: 0, hi: startHi.current, newHi: false };
  }, []);

  const award = (points: number, text: string, x: number, y: number) => {
    setScore((s) => s + points);
    const id = nextPop.current++;
    setPops((p) => [...p, { id, x, y, text }]);
    setTimeout(() => setPops((p) => p.filter((q) => q.id !== id)), 1000);
  };
  const awardRef = useRef(award);
  useEffect(() => {
    awardRef.current = award;
  });

  // The high score follows the score up, and stays in this browser
  useEffect(() => {
    const top = Math.max(score, startHi.current);
    const beaten = score > startHi.current && startHi.current > 0;
    setHi(top);
    if (beaten) setNewHi(true);
    lastGame = { score, hi: top, newHi: beaten };
    try {
      if (score > readHi()) localStorage.setItem(HI_KEY, String(score));
    } catch {}
  }, [score]);

  // The score display rolls up like a machine's
  useEffect(() => {
    if (shown === score) return;
    if (reduce) {
      setShown(score);
      return;
    }
    const id = setTimeout(
      () =>
        setShown((n) =>
          Math.min(score, n + Math.max(10, Math.ceil((score - n) / 6))),
        ),
      30,
    );
    return () => clearTimeout(id);
  }, [shown, score, reduce]);

  // Coins: any link or button clicked, outside the HUD
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const hit = (e.target as HTMLElement | null)?.closest?.("a, button");
      if (!hit || hit.closest("[data-arcade-hud]")) return;
      setCoins((c) => c + 1);
      awardRef.current(COIN, `+${COIN}`, e.clientX, e.clientY);
    };
    // Finding an easter egg while playing is a secret
    const onSecret = () =>
      awardRef.current(
        SECRET,
        `SECRET +${SECRET}`,
        window.innerWidth / 2,
        window.innerHeight / 2,
      );
    window.addEventListener("click", onClick, true);
    window.addEventListener("sl:egg-found", onSecret);
    return () => {
      window.removeEventListener("click", onClick, true);
      window.removeEventListener("sl:egg-found", onSecret);
    };
  }, []);

  // Stages: each section of each page, the first time it's mostly on screen
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const key = `${pathname}#${e.target.id || e.target.tagName}`;
          if (cleared.current.has(key)) continue;
          cleared.current.add(key);
          io.unobserve(e.target);
          awardRef.current(
            STAGE,
            `STAGE CLEAR +${STAGE}`,
            window.innerWidth / 2,
            window.innerHeight * 0.3,
          );
        }
      },
      { threshold: 0.35 },
    );
    // Wait a moment for the new page to render
    const id = setTimeout(
      () =>
        document
          .querySelectorAll("main section[id], footer")
          .forEach((s) => io.observe(s)),
      400,
    );
    return () => {
      clearTimeout(id);
      io.disconnect();
    };
  }, [pathname]);

  return (
    <>
      <div
        data-arcade-hud
        aria-hidden
        className="pointer-events-none fixed inset-x-0 top-0 z-[45] flex h-7 items-center justify-between bg-black px-gutter font-mono text-[11px] uppercase tracking-[0.18em] text-signal [text-shadow:0_0_8px_color-mix(in_srgb,var(--signal)_70%,transparent)]"
      >
        <span className="flex gap-3">
          <span className="animate-[arcade-blink_1s_steps(1)_infinite] text-white">
            1UP
          </span>
          <span className="tabular-nums">{pad(shown)}</span>
        </span>
        <span
          className={
            newHi ? "animate-[arcade-blink_0.5s_steps(1)_infinite]" : ""
          }
        >
          {newHi ? "NEW " : ""}HI-SCORE{" "}
          <span className="tabular-nums text-white">{pad(hi)}</span>
        </span>
        <span>
          COINS{" "}
          <span className="tabular-nums text-white">
            ×{String(coins).padStart(2, "0")}
          </span>
        </span>
      </div>

      <AnimatePresence>
        {pops.map((p) => (
          <motion.span
            key={p.id}
            aria-hidden
            className="pointer-events-none fixed z-[9997] -translate-x-1/2 -translate-y-1/2 whitespace-nowrap font-mono text-[13px] font-bold text-signal [text-shadow:0_0_10px_color-mix(in_srgb,var(--signal)_80%,transparent)]"
            style={{ left: p.x, top: p.y }}
            initial={{ opacity: 1, y: 0, scale: 0.8 }}
            animate={{ opacity: 0, y: reduce ? 0 : -48, scale: 1 }}
            transition={{ duration: 0.9, ease: "easeOut" }}
          >
            {p.text}
          </motion.span>
        ))}
      </AnimatePresence>
    </>
  );
}
