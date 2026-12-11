"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import DeskPeek, { type Peek } from "./desk-peek";

/**
 * A line-drawn skyline whose windows light up with the time of day in Nagpur.
 * Most windows follow the city's rhythm (dark at midday, busiest in the evening); one orange
 * window, "my desk", is lit during the night shift. The ground is the footer's divider line,
 * so the drawing has no base line of its own.
 *
 * Easter egg: knock on "my desk" (click the window or its label). If the light's on, I turn round,
 * wave and switch it off; knock again and it comes back on, with me back at the keyboard.
 */

// Night shift, in IST hours: from NIGHT_START until NIGHT_END (past midnight)
const NIGHT_START = 20;
const NIGHT_END = 1;

const W = 400;
const BASE = 220;

// Seeded random numbers, so the server and the browser draw the same city
let seed = 7;
const rnd = () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};
const j = (v: number) => +(v + (rnd() - 0.5) * 1.1).toFixed(2); // a hand-drawn wobble

type Win = { x: number; y: number; t: number; mine: boolean };

function drawCity() {
  const plan: [number, number, ("spire" | "mast")?][] = [
    [26, 70], [20, 96], [30, 58], [22, 118], [34, 84], [24, 150, "spire"], [28, 104], [20, 72],
    [30, 128], [22, 170, "mast"], [32, 92], [20, 64], [28, 110], [24, 78], [26, 54],
  ];
  const blocks: { x: number; w: number; h: number; kind?: "spire" | "mast" }[] = [];
  let x = 48; // room for the Ferris wheel
  for (const [w, h, kind] of plan) {
    blocks.push({ x, w, h, kind });
    x += w + (rnd() < 0.4 ? 3 : 0);
  }
  const scale = (W - 52) / (x - 48);
  blocks.forEach((b) => {
    b.x = 48 + (b.x - 48) * scale;
    b.w *= scale;
  });

  const paths: string[] = [];
  const windows: Win[] = [];
  blocks.forEach((b) => {
    const top = BASE - b.h;
    let d = `M${j(b.x)} ${BASE} L${j(b.x)} ${j(top)} L${j(b.x + b.w)} ${j(top)} L${j(b.x + b.w)} ${BASE}`;
    const c = b.x + b.w / 2;
    if (b.kind === "spire") {
      d += ` M${b.x + 4} ${top} L${b.x + 4} ${top - 14} L${b.x + b.w - 4} ${top - 14} L${b.x + b.w - 4} ${top}`;
      d += ` M${c - 5} ${top - 14} L${c - 5} ${top - 30} L${c + 5} ${top - 30} L${c + 5} ${top - 14}`;
      d += ` M${c - 5} ${top - 30} L${c} ${top - 58} L${c + 5} ${top - 30}`;
    }
    if (b.kind === "mast") {
      d += ` M${b.x + 3} ${top} L${c - 3} ${top - 12} L${c + 3} ${top - 12} L${b.x + b.w - 3} ${top} M${c} ${top - 12} L${c} ${top - 44}`;
    }
    paths.push(d);

    const cols = Math.max(2, Math.floor((b.w - 6) / 6.5));
    const cw = (b.w - 6) / cols;
    const mine: Win[] = [];
    for (let y = top + 7; y < BASE - 8; y += 9) {
      for (let k = 0; k < cols; k++) {
        const win = { x: +(b.x + 3 + k * cw + cw / 2 - 1.6).toFixed(2), y, t: rnd(), mine: false };
        windows.push(win);
        if (b.kind === "mast") mine.push(win);
      }
    }
    if (mine.length) mine[Math.floor(mine.length * 0.35)].mine = true;
  });

  // Ferris wheel on the left
  const fx = 22;
  const fy = BASE - 20;
  const spokes = Array.from({ length: 8 }, (_, a) => {
    const r = (a * Math.PI) / 4;
    return `M${fx} ${fy} L${(fx + 14 * Math.cos(r)).toFixed(2)} ${(fy + 14 * Math.sin(r)).toFixed(2)}`;
  }).join(" ");
  paths.push(`${spokes} M${fx - 7} ${BASE} L${fx} ${fy} L${fx + 7} ${BASE}`);

  const stars = Array.from({ length: 22 }, (_, i) => ({
    x: +(rnd() * W).toFixed(1),
    y: +(rnd() * 60).toFixed(1),
    o: 0.25 + (i % 5) * 0.12,
  }));
  return { paths, windows, stars, wheel: { x: fx, y: fy } };
}

const CITY = drawCity();
const MY_WINDOW = CITY.windows.find((w) => w.mine)!;

/** Share of the city's windows lit at a given hour (IST), eased between a few points of a day. */
function litShare(h: number) {
  const k: [number, number][] = [
    [0, 0.28], [1, 0.12], [5, 0.06], [6.5, 0.16], [8, 0.05], [16.5, 0.05],
    [18, 0.35], [19.5, 0.72], [22, 0.62], [23.5, 0.4], [24, 0.28],
  ];
  for (let i = 1; i < k.length; i++) {
    if (h <= k[i][0]) {
      const [a, fa] = k[i - 1];
      const [b, fb] = k[i];
      return fa + ((fb - fa) * (h - a)) / (b - a);
    }
  }
  return 0.28;
}

const istMinutes = () => {
  const d = new Date();
  return (d.getUTCHours() * 60 + d.getUTCMinutes() + 330) % 1440;
};

function caption(m: number, desk: boolean | null) {
  const h = m / 60;
  const hh = Math.floor(h);
  const time = `${((hh + 11) % 12) + 1}:${String(m % 60).padStart(2, "0")} ${hh < 12 ? "am" : "pm"}`;
  // After a knock: the window says what the clock would not
  if (desk === false) return `${time} in Nagpur. Lights out, taking a break.`;
  if (desk === true && !(h >= NIGHT_START || h < NIGHT_END)) return `${time} in Nagpur. Fine, you got me back at my desk.`;
  if (h >= NIGHT_START || h < NIGHT_END) return `${time} in Nagpur. My window's lit, I'm building.`;
  if (h >= 9 && h < 17) return `${time} in Nagpur. Lights off, I'm at my 9-to-5.`;
  if (h >= 17) return `${time} in Nagpur. The lights are coming on.`;
  if (h < 7) return `${time} in Nagpur. The city's asleep, so am I.`;
  return `${time} in Nagpur. The city's waking up.`;
}

export default function NightSkyline({ className = "" }: { className?: string }) {
  // Unknown until the browser knows the time: the server draws the city with every light off
  const [minutes, setMinutes] = useState<number | null>(null);
  // Set by knocking: the desk light on or off whatever the clock says (null: follow the clock)
  const [desk, setDesk] = useState<boolean | null>(null);
  const [peek, setPeek] = useState<Peek | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    setMinutes(istMinutes());
    const id = setInterval(() => setMinutes(istMinutes()), 60_000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const h = minutes === null ? 12 : minutes / 60;
  const share = minutes === null ? 0 : litShare(h);
  const night = minutes !== null && (h >= 18.5 || h < 6);
  const myDesk = desk ?? (minutes !== null && (h >= NIGHT_START || h < NIGHT_END));

  const later = (ms: number, fn: () => void) => timers.current.push(setTimeout(fn, ms));
  const knock = () => {
    if (peek || minutes === null) return; // let the scene play out
    if (myDesk) {
      setPeek("hi");
      later(1500, () => setPeek("bye"));
      later(2900, () => {
        setDesk(false);
        setPeek(null);
      });
    } else {
      setDesk(true);
      setPeek("work");
      later(2600, () => setPeek(null));
    }
  };
  const labelX = MY_WINDOW.x + 1.6;
  const labelY = MY_WINDOW.y + 2.2;

  return (
    <figure className={className}>
      <figcaption className="label-mono mb-3 min-h-[1.4em] text-mutedText md:text-right" aria-live="off">
        {minutes === null ? "" : caption(minutes, desk)}
      </figcaption>
      <div className="relative">
      <svg viewBox={`0 0 ${W} ${BASE}`} className="block w-full overflow-visible text-ink" aria-hidden>
        {/* Sky: a sun by day, a moon and a few stars at night */}
        <g fill="none" stroke="currentColor" strokeWidth={1} vectorEffect="non-scaling-stroke">
          <path
            d="M372 26 a12 12 0 1 0 10 18 a9 9 0 1 1 -10 -18"
            vectorEffect="non-scaling-stroke"
            className="transition-opacity duration-1000"
            opacity={night ? 1 : 0}
          />
          <g className="transition-opacity duration-1000" opacity={minutes !== null && !night ? 0.8 : 0}>
            <circle cx={372} cy={34} r={8} vectorEffect="non-scaling-stroke" />
            {Array.from({ length: 8 }, (_, a) => {
              const r = (a * Math.PI) / 4;
              return (
                <line
                  key={a}
                  x1={(372 + 11 * Math.cos(r)).toFixed(2)}
                  y1={(34 + 11 * Math.sin(r)).toFixed(2)}
                  x2={(372 + 15 * Math.cos(r)).toFixed(2)}
                  y2={(34 + 15 * Math.sin(r)).toFixed(2)}
                  vectorEffect="non-scaling-stroke"
                />
              );
            })}
          </g>
        </g>
        {CITY.stars.map((s, i) => (
          <circle
            key={i}
            cx={s.x}
            cy={s.y}
            r={0.7}
            fill="currentColor"
            className="transition-opacity duration-1000"
            opacity={night ? s.o : 0}
          />
        ))}

        {/* Buildings and the Ferris wheel */}
        <g fill="none" stroke="currentColor" strokeWidth={1.2} strokeLinejoin="round" opacity={0.85}>
          {CITY.paths.map((d, i) => (
            <path key={i} d={d} vectorEffect="non-scaling-stroke" />
          ))}
          <circle cx={CITY.wheel.x} cy={CITY.wheel.y} r={14} vectorEffect="non-scaling-stroke" />
        </g>

        {/* Windows: each has its own switch-on point, so the city lights up a few at a time */}
        {CITY.windows.map((w, i) => {
          const on = w.mine ? myDesk : w.t < share;
          return (
            <rect
              key={i}
              x={w.x}
              y={w.y}
              width={3.2}
              height={4.4}
              strokeWidth={0.5}
              className={`transition-[fill-opacity,stroke-opacity] duration-1000 ${
                w.mine ? "fill-signal" : "fill-[#ffb85c] day:fill-[#d9861c]"
              } stroke-current`}
              style={{ transitionDelay: `${Math.round(w.t * 1500)}ms` }}
              fillOpacity={on ? (w.mine ? 1 : 0.55 + w.t * 0.4) : 0}
              strokeOpacity={on ? 0 : 0.18}
            />
          );
        })}

        {/* "my desk": a dashed pointer here, the words in HTML below so they keep a readable size */}
        <g className="text-signal transition-opacity duration-700" opacity={myDesk ? 1 : 0.35}>
          <path
            d={`M${labelX + 3} ${labelY} C ${labelX + 18} ${labelY - 4}, ${labelX + 24} ${labelY - 16}, ${labelX + 30} ${labelY - 22}`}
            fill="none"
            stroke="currentColor"
            strokeWidth={1}
            strokeDasharray="2 2"
            vectorEffect="non-scaling-stroke"
          />
        </g>
      </svg>
      <span
        aria-hidden
        onClick={knock}
        className={`absolute -translate-y-full cursor-pointer whitespace-nowrap pb-0.5 font-mono text-[11px] text-signal transition-opacity duration-700 ${
          myDesk ? "opacity-100" : "opacity-35"
        }`}
        style={{ left: `${((labelX + 31) / W) * 100}%`, top: `${((labelY - 21) / BASE) * 100}%` }}
      >
        my desk
      </span>
      {/* The window is a few pixels across, so the button around it is the size of a fingertip */}
      <button
        type="button"
        onClick={knock}
        aria-label={myDesk ? "Knock on my desk window" : "Knock on my desk window (the light's off)"}
        className="absolute size-8 -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full outline-offset-0 focus-visible:outline-2 focus-visible:outline-signal"
        style={{ left: `${((MY_WINDOW.x + 1.6) / W) * 100}%`, top: `${((MY_WINDOW.y + 2.2) / BASE) * 100}%` }}
      />
      <AnimatePresence>
        {peek && (
          <motion.div
            key="peek"
            className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full pb-3"
            style={{
              left: `${((MY_WINDOW.x + 1.6) / W) * 100}%`,
              top: `${(MY_WINDOW.y / BASE) * 100}%`,
              transformOrigin: "50% 100%",
            }}
            initial={{ opacity: 0, scale: 0.6, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 6 }}
            transition={{ type: "spring", stiffness: 420, damping: 28 }}
          >
            <DeskPeek peek={peek} />
          </motion.div>
        )}
      </AnimatePresence>
      </div>
    </figure>
  );
}
