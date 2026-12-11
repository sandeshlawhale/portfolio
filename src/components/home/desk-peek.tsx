"use client";

import { motion, useReducedMotion } from "motion/react";

export type Peek = "hi" | "bye" | "work";

const CAPTION: Record<Peek, string> = {
  hi: "oh, hi 👋",
  bye: "lights out. see you tomorrow",
  work: "okay okay, back to work ☕",
};

/**
 * Easter egg: what you see through "my desk" window after knocking on it. A line drawing in the
 * skyline's style: me turning round to wave, or back at the monitor typing.
 */
export default function DeskPeek({ peek }: { peek: Peek }) {
  const reduce = useReducedMotion();
  const working = peek === "work";

  return (
    <div className="w-[180px] rounded-xl border border-line bg-surface p-2.5 text-ink shadow-[0_12px_40px_-12px_rgb(0_0_0/0.45)]">
      <svg viewBox="0 0 120 76" className="block w-full" aria-hidden>
        {/* the room behind the window, lit warm */}
        <rect x={1} y={1} width={118} height={74} rx={4} className="fill-signal/10" />
        <g fill="none" stroke="currentColor" strokeWidth={1.2} strokeLinecap="round" strokeLinejoin="round">
          {/* desk */}
          <path d="M8 64 L112 64 M18 64 L18 74 M102 64 L102 74" />
          {/* monitor, glowing while I work */}
          <rect x={64} y={26} width={36} height={25} rx={2} className={working ? "fill-signal/30" : "fill-none"} />
          <path d="M82 51 L82 64 M74 64 L90 64" />
          {working && (
            <motion.path
              d="M70 34 L84 34 M70 39 L92 39 M70 44 L80 44"
              strokeWidth={1}
              className="text-signal"
              stroke="currentColor"
              initial={{ pathLength: reduce ? 1 : 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.4, repeat: reduce ? 0 : Infinity, ease: "linear" }}
            />
          )}
          {/* me */}
          <circle cx={38} cy={30} r={8} />
          <path d="M24 64 C24 46, 52 46, 52 64" />
          {working ? (
            <>
              <circle cx={43} cy={29} r={0.9} fill="currentColor" stroke="none" />
              <motion.path
                d="M47 52 L60 61"
                animate={reduce ? undefined : { rotate: [0, -6, 0, -4, 0] }}
                transition={{ duration: 0.5, repeat: Infinity }}
                style={{ transformBox: "fill-box", transformOrigin: "0% 0%" }}
              />
            </>
          ) : (
            <>
              <circle cx={35} cy={29} r={0.9} fill="currentColor" stroke="none" />
              <circle cx={41} cy={29} r={0.9} fill="currentColor" stroke="none" />
              <path d={peek === "bye" ? "M35.5 34 Q38 32.6 40.5 34" : "M35 33 Q38 35.6 41 33"} />
              {/* the waving arm, pivoting at the shoulder */}
              <motion.path
                d="M47 51 L55 30 M53 28 L55 30 L57 28"
                animate={reduce ? undefined : { rotate: [0, 18, -8, 18, 0] }}
                transition={{ duration: 0.9, repeat: Infinity, ease: "easeInOut" }}
                style={{ transformBox: "fill-box", transformOrigin: "0% 100%" }}
              />
            </>
          )}
        </g>
      </svg>
      <p className="mt-2 text-center font-mono text-[11px] leading-snug text-mutedText" aria-live="polite">
        {CAPTION[peek]}
      </p>
    </div>
  );
}
