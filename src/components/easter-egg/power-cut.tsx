"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { toast } from "sonner";
import { POWER_CUT_EVENT } from "./events";

/**
 * Easter egg: flip the day/night shift a dozen times in a few seconds and the breaker trips.
 * The page goes dark except for "my desk" (it's on the inverter), then the generator kicks in.
 * Any key or click brings the lights back early.
 */
type Phase = "dark" | "generator";

export default function PowerCut() {
  const [phase, setPhase] = useState<Phase | null>(null);
  const reduce = useReducedMotion();
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const end = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setPhase(null);
  }, []);

  useEffect(() => {
    const trip = () => {
      timers.current.forEach(clearTimeout);
      toast.dismiss(); // nothing glows in a power cut but my desk
      setPhase("dark");
      timers.current = [setTimeout(() => setPhase("generator"), 2600), setTimeout(() => setPhase(null), 4000)];
    };
    window.addEventListener(POWER_CUT_EVENT, trip);
    return () => {
      window.removeEventListener(POWER_CUT_EVENT, trip);
      timers.current.forEach(clearTimeout);
    };
  }, []);

  useEffect(() => {
    if (!phase) return;
    window.addEventListener("keydown", end);
    return () => window.removeEventListener("keydown", end);
  }, [phase, end]);

  return (
    <AnimatePresence>
      {phase && (
        <motion.div
          key="power-cut"
          onClick={end}
          role="status"
          aria-live="assertive"
          className="fixed inset-0 z-[9999] flex cursor-pointer flex-col justify-between bg-[#060606] px-gutter py-[clamp(20px,4vw,48px)] text-white"
          initial={{ opacity: 0 }}
          // A dying-bulb flicker on the way out and on the way back, unless motion is reduced
          animate={{ opacity: reduce ? 1 : [0, 1, 0.25, 1, 0.6, 1] }}
          exit={{ opacity: reduce ? 0 : [1, 0.2, 0.8, 0], transition: { duration: reduce ? 0.2 : 0.5 } }}
          transition={{ duration: reduce ? 0.2 : 0.45, times: reduce ? undefined : [0, 0.15, 0.3, 0.5, 0.7, 1] }}
        >
          <p className="label-mono text-white/50">⚡ Power cut</p>

          <div className="flex flex-col items-center gap-5 text-center">
            <motion.div
              className="h-12 w-9 rounded-[3px] bg-signal shadow-[0_0_40px_8px_var(--signal)]"
              animate={reduce ? undefined : { opacity: [1, 0.85, 1] }}
              transition={{ duration: 2.2, repeat: Infinity }}
              aria-hidden
            />
            <p className="font-mono text-sm text-signal">my desk</p>
            <p className="max-w-[32ch] font-mono text-xs leading-relaxed text-white/55">
              {phase === "dark"
                ? "You flipped the shift so many times the breaker gave up. My desk is on the inverter, obviously."
                : "Generator on. Please flip responsibly."}
            </p>
          </div>

          <div className="flex items-end justify-between gap-6 font-mono text-[clamp(12px,1.1vw,14px)] text-white/50">
            <span>
              {phase === "generator" ? (
                <>
                  [<span className="text-signal"> OK </span>] Started generator.service
                </>
              ) : (
                <>
                  [<span className="text-red-400">FAIL</span>] mains.target: breaker tripped
                </>
              )}
            </span>
            <span className="label-mono hidden sm:inline">Press any key</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
