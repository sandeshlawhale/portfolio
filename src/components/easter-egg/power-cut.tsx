"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, animate, motion, useReducedMotion } from "motion/react";
import { toast } from "sonner";
import { markFound } from "./found";
import { POWER_CUT_EVENT } from "./events";

/**
 * Easter egg: flip the day/night shift ten times in a few seconds and the breaker trips.
 * The screen goes dark (my desk stays lit, it's on the inverter), then someone pull-starts the
 * generator: it sputters twice, catches on the third pull, the mains needle climbs to 230 V and the
 * lights come back. Plays start to finish; clicks and keys can't cut it short.
 */

type Phase = "dark" | "pull1" | "pull2" | "pull3" | "running" | "restored";

// [ms after the trip, phase]
const TIMELINE: [number, Phase][] = [
  [0, "dark"],
  [1500, "pull1"],
  [2500, "pull2"],
  [3500, "pull3"],
  [3900, "running"],
  [5900, "restored"],
];
const END = 6500; // ms: the curtain lifts

const ORDER: Phase[] = ["dark", "pull1", "pull2", "pull3", "running", "restored"];

// The log, line by line: [the phase it appears in, status, text]
const LOG: [Phase, string, string][] = [
  ["dark", "FAIL", "mains.target: breaker tripped (someone flipped the shift 10 times)"],
  ["dark", " OK ", "desk.service: running on inverter, obviously"],
  ["pull1", "FAIL", "generator.service: pull 1/3… sputtered"],
  ["pull2", "FAIL", "generator.service: pull 2/3… coughed, gave up"],
  ["pull3", " .. ", "generator.service: pull 3/3…"],
  ["running", " OK ", "generator.service: VROOM"],
  ["restored", " OK ", "Reached lights.target. Please flip responsibly."],
];

const reached = (now: Phase, p: Phase) => ORDER.indexOf(now) >= ORDER.indexOf(p);

/** A line drawing of a pull-start generator, in the skyline's style. */
function Generator({ phase, reduce }: { phase: Phase; reduce: boolean }) {
  const running = reached(phase, "running");
  const pulling = phase === "pull1" || phase === "pull2" || phase === "pull3";
  const sputter = phase === "pull1" || phase === "pull2";

  return (
    <motion.svg
      viewBox="0 0 200 130"
      className="w-[min(78vw,340px)] overflow-visible text-white"
      aria-hidden
      // Idle: still. Sputtering: a couple of jolts. Running: a steady rattle.
      animate={
        reduce
          ? undefined
          : running
            ? { x: [0, -1.2, 1.2, -0.8, 0], y: [0, 0.8, -0.6, 0.4, 0] }
            : sputter
              ? { x: [0, -3, 3, -2, 0], rotate: [0, -1.5, 1.5, 0] }
              : { x: 0, y: 0, rotate: 0 }
      }
      transition={running ? { duration: 0.12, repeat: Infinity } : { duration: 0.35, delay: 0.25 }}
    >
      <g fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
        {/* frame and handle */}
        <path d="M34 46 L34 32 L150 32 L150 46" />
        <rect x={26} y={46} width={132} height={56} rx={5} />
        <path d="M70 32 L70 24 L84 24 L84 32" />
        {/* wheels */}
        <circle cx={44} cy={110} r={10} />
        <circle cx={140} cy={110} r={10} />
        {/* panel: the socket, and a lamp that lights when it runs */}
        <rect x={104} y={58} width={42} height={32} rx={3} />
        <path d="M116 70 L116 76 M124 70 L124 76" />
        <circle cx={137} cy={66} r={3} className={running ? "fill-signal stroke-signal" : ""} />
        {/* flywheel: spins when running */}
        <circle cx={66} cy={74} r={16} />
        <motion.g
          animate={running && !reduce ? { rotate: 360 } : sputter && !reduce ? { rotate: [0, 120, 90] } : { rotate: 0 }}
          transition={running ? { duration: 0.35, repeat: Infinity, ease: "linear" } : { duration: 0.5 }}
          style={{ transformBox: "view-box", transformOrigin: "66px 74px" }}
        >
          <path d="M66 62 L66 86 M54 74 L78 74 M57.5 65.5 L74.5 82.5 M74.5 65.5 L57.5 82.5" strokeWidth={1.1} />
        </motion.g>
        {/* exhaust */}
        <path d="M158 56 L172 56 L172 42" />
      </g>

      {/* the pull cord: yanked out to the left on each pull */}
      <motion.g
        key={phase}
        initial={{ x: 0 }}
        animate={pulling && !reduce ? { x: [0, -70, 0] } : { x: 0 }}
        transition={{ duration: 0.55, ease: [0.2, 0.8, 0.3, 1] }}
        fill="none"
        stroke="currentColor"
        strokeWidth={1.6}
        strokeLinecap="round"
      >
        <path d="M50 74 L18 74" strokeDasharray="2 3" />
        <path d="M18 66 L18 82" strokeWidth={3} className="text-signal" stroke="currentColor" />
      </motion.g>

      {/* smoke: a sad puff when it sputters, a steady stream when it runs */}
      {!reduce &&
        (sputter ? [0, 1] : running ? [0, 1, 2, 3] : []).map((i) => (
          <motion.circle
            key={`${phase}-${i}`}
            cx={172}
            cy={38}
            r={sputter ? 6 : 4}
            fill="currentColor"
            initial={{ opacity: 0, x: 0, y: 0, scale: 0.4 }}
            animate={{ opacity: [0, 0.35, 0], x: [0, 10 + i * 4], y: [0, -26 - i * 4], scale: [0.4, 1.6] }}
            transition={{
              duration: sputter ? 0.9 : 1.1,
              delay: (sputter ? 0.3 : 0) + i * (sputter ? 0.18 : 0.28),
              repeat: running ? Infinity : 0,
              ease: "easeOut",
            }}
          />
        ))}

      {/* comic sound effects */}
      <AnimatePresence>
        {(sputter || phase === "running") && (
          <motion.text
            key={phase}
            x={sputter ? 178 : 168}
            y={sputter ? 22 : 16}
            textAnchor="middle"
            className="fill-signal font-display-condensed uppercase"
            fontSize={sputter ? 15 : 22}
            fontWeight={800}
            initial={{ scale: 0, rotate: -10, opacity: 0 }}
            animate={{ scale: [0, 1.3, 1], rotate: [-10, 6, -3], opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.15 } }}
            transition={{ duration: 0.35, delay: sputter ? 0.25 : 0 }}
            style={{ transformBox: "fill-box", transformOrigin: "50% 50%" }}
          >
            {phase === "pull1" ? "putt…" : phase === "pull2" ? "pff-pff…" : "VROOM!"}
          </motion.text>
        )}
      </AnimatePresence>
    </motion.svg>
  );
}

export default function PowerCut() {
  const [phase, setPhase] = useState<Phase | null>(null);
  const reduce = !!useReducedMotion();
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const volts = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const trip = () => {
      if (timers.current.length) return; // already playing
      toast.dismiss(); // nothing glows in a power cut but my desk
      timers.current = [
        ...TIMELINE.map(([at, p]) => setTimeout(() => setPhase(p), at)),
        setTimeout(() => {
          setPhase(null);
          timers.current = [];
          markFound("power-cut"); // once the lights are back, so the toast isn't lost in the dark
        }, END),
      ];
    };
    window.addEventListener(POWER_CUT_EVENT, trip);
    const t = timers;
    return () => {
      window.removeEventListener(POWER_CUT_EVENT, trip);
      t.current.forEach(clearTimeout);
    };
  }, []);

  // The mains needle: 0 V until the generator catches, then up to 230 V (Indian mains)
  const running = !!phase && reached(phase, "running");
  useEffect(() => {
    if (!volts.current) return;
    if (!running) {
      volts.current.textContent = "000";
      return;
    }
    const el = volts.current;
    const controls = animate(0, 230, {
      duration: reduce ? 0 : 1.6,
      ease: [0.3, 0, 0.2, 1],
      onUpdate: (v) => (el.textContent = String(Math.round(v)).padStart(3, "0")),
    });
    return () => controls.stop();
  }, [running, reduce]);

  const lines = phase ? LOG.filter(([p]) => reached(phase, p)) : [];

  return (
    <AnimatePresence>
      {phase && (
        <motion.div
          key="power-cut"
          role="status"
          aria-live="polite"
          aria-label="Power cut. The generator is starting."
          // Holds every click and key press until the lights are back
          onPointerDown={(e) => e.preventDefault()}
          className="fixed inset-0 z-[9999] flex select-none flex-col justify-between overflow-hidden bg-[#060606] px-gutter py-[clamp(20px,4vw,48px)] text-white"
          initial={{ opacity: 0 }}
          // A dying-bulb flicker on the way in
          animate={{ opacity: reduce ? 1 : [0, 1, 0.25, 1, 0.6, 1] }}
          transition={{ duration: reduce ? 0.2 : 0.45, times: reduce ? undefined : [0, 0.15, 0.3, 0.5, 0.7, 1] }}
          // The lights come back the way the boot screen leaves: the curtain lifts
          exit={{ clipPath: "inset(0% 0% 100% 0%)", transition: { duration: 0.7, ease: [0.76, 0, 0.24, 1] } }}
        >
          <div className="label-mono flex items-center justify-between text-white/50">
            <span className="flex items-center gap-2">
              <motion.span
                className={phase === "restored" ? "text-signal" : "text-white/70"}
                animate={!running && !reduce ? { opacity: [1, 0.2, 1] } : { opacity: 1 }}
                transition={{ duration: 0.9, repeat: running ? 0 : Infinity }}
              >
                ⚡
              </motion.span>
              {phase === "restored" ? "Power restored" : running ? "On generator" : "Power cut"}
            </span>
            <span className="flex items-center gap-2">
              my desk
              {/* the one window still lit */}
              <span className="inline-block h-4 w-3 rounded-[2px] bg-signal shadow-[0_0_14px_3px_var(--signal)]" />
            </span>
          </div>

          <div className="grid items-center gap-8 md:grid-cols-[minmax(0,1fr)_auto]">
            <ol className="order-2 font-mono text-[clamp(11px,1.05vw,14px)] leading-[1.9] text-white/80 md:order-1" aria-hidden>
              {lines.map(([p, status, text], i) => (
                <motion.li
                  key={`${p}-${i}`}
                  className="flex gap-3"
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <span className="w-[6ch] shrink-0 text-white/40">
                    [
                    <span className={status === "FAIL" ? "text-red-400" : status === " OK " ? "text-signal" : "text-white/70"}>
                      {status}
                    </span>
                    ]
                  </span>
                  <span className="min-w-0">{text}</span>
                </motion.li>
              ))}
              {phase !== "restored" && (
                <li className="flex gap-3">
                  <span className="w-[6ch] shrink-0" />
                  <span className="inline-block h-[1.1em] w-[0.6em] translate-y-[0.2em] animate-pulse bg-white/80" />
                </li>
              )}
            </ol>
            <div className="order-1 flex justify-center md:order-2">
              <Generator phase={phase} reduce={reduce} />
            </div>
          </div>

          <div className="flex items-end justify-between gap-6">
            <span className="label-mono text-white/50">
              {phase === "dark" ? "Someone get the generator…" : running ? "systemctl start lights" : "Pull harder"}
            </span>
            <span
              className={`flex items-baseline font-display-condensed font-bold leading-[0.8] tabular-nums transition-colors duration-500 ${
                running ? "text-signal" : "text-white/20"
              }`}
            >
              <span ref={volts} className="text-[clamp(80px,17vw,280px)]">
                000
              </span>
              <span className="text-[clamp(32px,6vw,96px)]">V</span>
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
