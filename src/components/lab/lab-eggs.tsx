"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { EGGS, useFound } from "@/components/easter-egg/found";
import { LAB_TITLE } from "./lab-card";

/**
 * The Lab's easter egg card: how many of the site's eggs this visitor has found, and hints for the
 * rest. "Next hint" rolls through them gently: every missing egg's vaguest hint first, then each
 * one's clearer hint, then the one that gives it away, and round again.
 */
export default function LabEggs() {
  const found = useFound(); // null until the browser has read it
  const [turn, setTurn] = useState(0);
  const reduce = useReducedMotion();

  const missing = EGGS.filter((e) => !found?.includes(e.id));
  const levels = Math.max(...EGGS.map((e) => e.hints.length));
  const queue = Array.from({ length: levels }, (_, level) =>
    missing.filter((e) => e.hints[level]).map((e) => ({ egg: e, level })),
  ).flat();
  const hint = queue.length ? queue[turn % queue.length] : null;
  const count = found?.length ?? 0;
  const done = found !== null && !missing.length;

  return (
    <div className="lab-card">
      <div>
        <h3 className={LAB_TITLE}>Easter eggs</h3>
        <div className="mt-4 flex items-end justify-between gap-4">
          <p
            className="font-display text-[56px] font-semibold leading-[0.8] tracking-[-0.04em]"
            aria-live="polite"
          >
            <span
              className={
                found === null ? "opacity-30" : count ? "text-signal" : ""
              }
            >
              {found === null ? "·" : count}
            </span>
            <span className="text-mutedText">/{EGGS.length}</span>
            <span className="sr-only"> found</span>
          </p>
          {/* one segment per egg; found ones light up and say which */}
          <ul className="flex gap-1.5 pb-1" aria-label="Easter eggs">
            {EGGS.map((e) => {
              const got = !!found?.includes(e.id);
              return (
                <li
                  key={e.id}
                  title={got ? e.name : "Not found yet"}
                  className={`h-1.5 w-6 rounded-full transition-colors duration-500 ${got ? "bg-signal" : "bg-ink/15"}`}
                >
                  <span className="sr-only">
                    {got ? `${e.name}, found` : "Not found yet"}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <div className="min-h-[88px]">
        {done ? (
          <p className="text-[15px] leading-relaxed text-mutedText">
            You found all of them. Nothing else is hiding here, for now.
          </p>
        ) : (
          <>
            <div className="flex items-center justify-between gap-3">
              <span className="label-mono text-mutedText">
                {hint
                  ? `Hint · ${"●".repeat(hint.level + 1)}${"○".repeat(hint.egg.hints.length - hint.level - 1)}`
                  : "Hint"}
              </span>
              <button
                type="button"
                onClick={() => setTurn((t) => t + 1)}
                disabled={!hint}
                className="label-mono rounded-sm text-mutedText transition-colors hover:text-signal focus-visible:text-signal disabled:opacity-40"
              >
                Next hint ↻
              </button>
            </div>
            <div className="relative mt-2 overflow-hidden">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.p
                  key={hint ? `${hint.egg.id}-${hint.level}` : "none"}
                  className="text-[15px] leading-relaxed text-mutedText"
                  aria-live="polite"
                  initial={reduce ? { opacity: 0 } : { y: "100%", opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={reduce ? { opacity: 0 } : { y: "-100%", opacity: 0 }}
                  transition={{ duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}
                >
                  {hint?.egg.hints[hint.level] ??
                    "There's more hiding on this site than it lets on."}
                </motion.p>
              </AnimatePresence>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
