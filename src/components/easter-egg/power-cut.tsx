"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { toast } from "sonner";
import { markFound } from "./found";
import { POWER_CUT_EVENT } from "./events";

/**
 * Easter egg: flip the day/night switch ten times in a few seconds and the breaker trips.
 * The lights flicker and die, and the pointer becomes a torch: its beam is the only light on the
 * page. Once it's fully dark, a fuse box hangs somewhere new, in view and a little way from the
 * pointer, with its lever down. After 30 seconds unfound, a small red light on it starts blinking;
 * after 45, a line of text says so.
 * Find it, flip the lever, and the power comes back. On a phone the torch follows your finger;
 * with a keyboard, tabbing to the fuse box swings the torch onto it.
 *
 * Nothing else ends it: clicks elsewhere and keys can't skip the hunt.
 */

type Phase = "trip" | "dark" | "restoring";

const TRIP_MS = 900; // the flicker before the dark
const RESTORE_MS = 900; // the lights stuttering back on
// Nudges, if the box still hasn't been found: first its red light starts blinking, later a line of text
const LED_MS = 30000;
const HINT_MS = 45000;
const BOX = { w: 76, h: 100 };

// Where the pointer was last seen (the theme switch, usually, as the breaker trips)
const pointer = { x: -1, y: -1 };

/**
 * A new spot every time, on the part of the page in view: a little way from the pointer, so the
 * torch doesn't land on the box straight away, but never across the whole screen from it.
 */
function pickSpot(px: number, py: number) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const m = 24;
  const top = 84; // clear of the top bar and the "find the fuse box" line
  const near = Math.max(190, Math.min(vw, vh) * 0.3); // beyond the beam's reach
  const far = near * 2.2;
  let best = { x: m, y: top, d: 0 };
  for (let i = 0; i < 80; i++) {
    const x = m + Math.random() * Math.max(0, vw - BOX.w - 2 * m);
    const y = top + Math.random() * Math.max(0, vh - BOX.h - top - m);
    const d = Math.hypot(x + BOX.w / 2 - px, y + BOX.h / 2 - py);
    if (d >= near && d <= far) return { x, y };
    if (d > best.d) best = { x, y, d }; // a small screen may have no spot in range: take the farthest
  }
  return { x: best.x, y: best.y };
}

// The darkness: black everywhere but a soft, warm circle of torchlight
const BEAM =
  "radial-gradient(circle var(--r) at var(--x) var(--y), rgb(255 210 150 / 0.06) 0%, rgb(0 0 0 / 0) 45%, rgb(0 0 0 / 0.55) 72%, rgb(0 0 0 / 0.995) 100%)";

export default function PowerCut() {
  const [phase, setPhase] = useState<Phase | null>(null);
  const [spot, setSpot] = useState({ x: 0, y: 0 });
  const [flipped, setFlipped] = useState(false);
  const [hint, setHint] = useState(0); // 0 none, 1 the light blinks, 2 and a line of text
  const reduce = !!useReducedMotion();
  const dark = useRef<HTMLDivElement>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const playing = useRef(false);

  const later = (ms: number, fn: () => void) =>
    timers.current.push(setTimeout(fn, ms));

  // The breaker trips
  useEffect(() => {
    const t = timers;
    const trip = () => {
      if (playing.current) return;
      playing.current = true;
      toast.dismiss(); // nothing glows in a power cut
      if (pointer.x < 0)
        Object.assign(pointer, {
          x: window.innerWidth / 2,
          y: window.innerHeight / 2,
        });
      setSpot(pickSpot(pointer.x, pointer.y));
      setFlipped(false);
      setHint(0);
      setPhase("trip");
      t.current.push(setTimeout(() => setPhase("dark"), TRIP_MS));
      t.current.push(setTimeout(() => setHint(1), TRIP_MS + LED_MS));
      t.current.push(setTimeout(() => setHint(2), TRIP_MS + HINT_MS));
    };
    const track = (e: PointerEvent) =>
      Object.assign(pointer, { x: e.clientX, y: e.clientY });
    window.addEventListener(POWER_CUT_EVENT, trip);
    window.addEventListener("pointermove", track, { passive: true });
    window.addEventListener("pointerdown", track, { passive: true });
    return () => {
      window.removeEventListener(POWER_CUT_EVENT, trip);
      window.removeEventListener("pointermove", track);
      window.removeEventListener("pointerdown", track);
      t.current.forEach(clearTimeout);
    };
  }, []);

  // The torch: the beam follows the pointer (a finger on touch), written straight to CSS variables
  const on = phase !== null;
  useEffect(() => {
    const el = dark.current;
    if (!on || !el) return;
    const aim = (x: number, y: number) => {
      el.style.setProperty("--x", `${x}px`);
      el.style.setProperty("--y", `${y}px`);
    };
    aim(pointer.x, pointer.y); // the torch comes on where the pointer is
    const onMove = (e: PointerEvent) => aim(e.clientX, e.clientY);
    const onFocus = (e: FocusEvent) => {
      // Tabbing onto the fuse box points the torch at it, so keyboard users can see what they found
      const box = (e.target as HTMLElement | null)?.closest?.(
        "[data-fuse-box]",
      );
      if (!box) return;
      const r = box.getBoundingClientRect();
      aim(r.left + r.width / 2, r.top + r.height / 2);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onMove, { passive: true });
    window.addEventListener("focusin", onFocus);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onMove);
      window.removeEventListener("focusin", onFocus);
    };
  }, [on]);

  const flip = () => {
    if (phase !== "dark" || flipped) return;
    setFlipped(true);
    timers.current.forEach(clearTimeout);
    timers.current = [];
    later(350, () => setPhase("restoring"));
    later(350 + RESTORE_MS, () => {
      setPhase(null);
      playing.current = false;
      if (!markFound("power-cut"))
        toast("Power's back ⚡", {
          description: "Maybe go easy on that switch.",
        });
    });
  };

  const flicker =
    phase === "trip"
      ? reduce
        ? 1
        : [0, 1, 0.15, 1, 0.5, 1]
      : phase === "restoring"
        ? reduce
          ? 0
          : [1, 0.2, 0.9, 0.1, 0.6, 0]
        : 1;

  return (
    <AnimatePresence>
      {phase && (
        <motion.div
          key="power-cut"
          exit={{ opacity: 0, transition: { duration: 0.2 } }}
        >
          <p className="sr-only" role="status">
            Power cut. Find the fuse box and flip its lever to bring the lights
            back. Tab reaches it.
          </p>

          {/* The fuse box, under the darkness: only the torch shows it */}
          {/* Only once it's fully dark, so it can't be spotted during the flicker */}
          {phase !== "trip" && (
            <button
              type="button"
              data-fuse-box
              onClick={flip}
              aria-label={
                flipped
                  ? "Fuse box: power restored"
                  : "Fuse box: flip the lever to restore power"
              }
              className="fixed z-[9990] cursor-pointer rounded-[10px] border border-white/15 bg-[#2a2b30] p-2 text-left shadow-[0_6px_18px_rgb(0_0_0/0.5)] outline-none focus-visible:ring-2 focus-visible:ring-signal"
              style={{ left: spot.x, top: spot.y, width: BOX.w, height: BOX.h }}
            >
              <span
                aria-hidden
                className="block h-2.5 rounded-sm"
                style={{
                  background:
                    "repeating-linear-gradient(135deg, #f5c400 0 6px, #111 6px 12px)",
                }}
              />
              <span
                aria-hidden
                className="mt-1.5 block text-center font-mono text-[9px] tracking-[0.2em] text-white/60"
              >
                MAIN
              </span>
              {/* the lever in its slot: down is off */}
              <span
                aria-hidden
                className="absolute bottom-3 left-1/2 h-[46px] w-3.5 -translate-x-1/2 rounded-full bg-black/70"
              >
                <motion.span
                  className="absolute left-1/2 h-4 w-7 -translate-x-1/2 rounded-[5px] border border-white/30 bg-[#d8d8d8]"
                  initial={false}
                  animate={{ top: flipped ? 2 : 28 }}
                  transition={{ type: "spring", stiffness: 700, damping: 22 }}
                />
              </span>
              <span
                aria-hidden
                className="absolute bottom-2 right-2 font-mono text-[7px] text-white/40"
              >
                {flipped ? "ON" : "OFF"}
              </span>
            </button>
          )}

          {/* The dark, with the torch's hole in it. Takes no clicks: they reach the page and the box */}
          <motion.div
            ref={dark}
            aria-hidden
            className="pointer-events-none fixed inset-0 z-[9991]"
            style={
              {
                "--r": "clamp(120px, 16vmin, 180px)",
                "--x": `${pointer.x}px`,
                "--y": `${pointer.y}px`,
                background: BEAM,
              } as React.CSSProperties
            }
            initial={{ opacity: 0 }}
            animate={{ opacity: flicker }}
            transition={{
              duration: (phase === "restoring" ? RESTORE_MS : TRIP_MS) / 1000,
              ease: "linear",
            }}
          />

          {/* Over the dark: the box's little red light, and what to do */}
          {hint >= 1 && phase === "dark" && !flipped && (
            <span
              aria-hidden
              className="pointer-events-none fixed z-[9992] size-1.5 animate-[fuse-led_1.4s_steps(1)_infinite] rounded-full bg-red-500 shadow-[0_0_8px_2px_rgb(239_68_68/0.7)]"
              style={{ left: spot.x + BOX.w - 14, top: spot.y + 22 }}
            />
          )}
          <AnimatePresence>
            {phase === "dark" && !flipped && (
              <motion.p
                key="what-now"
                aria-hidden
                className="pointer-events-none fixed inset-x-0 top-6 z-[9992] text-center font-mono text-[12px] tracking-[0.15em] text-white/45"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                ⚡ POWER CUT · FIND THE FUSE BOX
              </motion.p>
            )}
            {hint >= 2 && phase === "dark" && !flipped && (
              <motion.p
                key="hint"
                aria-hidden
                className="pointer-events-none fixed inset-x-0 bottom-8 z-[9992] text-center font-mono text-[12px] text-white/45"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
              >
                psst. something&apos;s blinking.
              </motion.p>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
