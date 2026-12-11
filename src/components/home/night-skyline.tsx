"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { BASE, CityDrawing, MY_WINDOW, NIGHT_END, NIGHT_START, W, WIN_H, WIN_W } from "./skyline-city";
import dynamic from "next/dynamic";

// Loaded on the first knock, not with the page; the KNOCK KNOCK plays while it arrives
const DeskZoom = dynamic(() => import("./desk-zoom"), { ssr: false });

/**
 * A line-drawn skyline whose windows light up with the time of day in Nagpur.
 * Most windows follow the city's rhythm (dark at midday, busiest in the evening); one orange
 * window, "my desk", is lit during the night shift. The ground is the footer's divider line,
 * so the drawing has no base line of its own.
 *
 * Easter egg: knock on "my desk" (click the window or its label). A comic KNOCK KNOCK, then the
 * camera dives into the window, behind the page's text, to watch me struggling with something at
 * my desk, and pulls back out (desk-zoom.tsx).
 */

const KNOCK_MS = 450; // the KNOCK KNOCK, before the camera moves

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

function caption(m: number) {
  const h = m / 60;
  const hh = Math.floor(h);
  const time = `${((hh + 11) % 12) + 1}:${String(m % 60).padStart(2, "0")} ${hh < 12 ? "am" : "pm"}`;
  if (h >= NIGHT_START || h < NIGHT_END) return `${time} in Nagpur. My window's lit, I'm building.`;
  if (h >= 9 && h < 17) return `${time} in Nagpur. Lights off, I'm at my 9-to-5.`;
  if (h >= 17) return `${time} in Nagpur. The lights are coming on.`;
  if (h < 7) return `${time} in Nagpur. The city's asleep, so am I.`;
  return `${time} in Nagpur. The city's waking up.`;
}

export default function NightSkyline({ className = "" }: { className?: string }) {
  // Unknown until the browser knows the time: the server draws the city with every light off
  const [minutes, setMinutes] = useState<number | null>(null);
  const [knocking, setKnocking] = useState(0); // non-zero while the KNOCK KNOCK shows; a new value replays it
  const [zooming, setZooming] = useState(false);
  const busy = useRef(false);
  const svg = useRef<SVGSVGElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    setMinutes(istMinutes());
    const id = setInterval(() => setMinutes(istMinutes()), 60_000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  const ready = minutes !== null;
  const h = minutes === null ? 12 : minutes / 60;
  const share = minutes === null ? 0 : litShare(h);
  const night = ready && (h >= 18.5 || h < 6);
  const myDesk = ready && (h >= NIGHT_START || h < NIGHT_END);

  const knock = () => {
    if (busy.current || !ready) return; // let the scene play out
    busy.current = true;
    void import("./desk-zoom");
    setKnocking(Date.now());
    timer.current = setTimeout(() => {
      setKnocking(0);
      setZooming(true);
    }, KNOCK_MS);
  };

  const cx = MY_WINDOW.x + WIN_W / 2;
  const cy = MY_WINDOW.y + WIN_H / 2;
  const labelX = cx;
  const labelY = cy;

  return (
    <figure className={className}>
      <figcaption className="label-mono mb-3 min-h-[1.4em] text-mutedText md:text-right" aria-live="off">
        {minutes === null ? "" : caption(minutes)}
      </figcaption>
      <div className="relative">
        <svg
          ref={svg}
          viewBox={`0 0 ${W} ${BASE}`}
          className="block w-full overflow-visible text-ink"
          aria-hidden
        >
          <CityDrawing ready={ready} night={night} share={share} myDesk={myDesk} />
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
          className={`absolute -translate-y-full cursor-pointer whitespace-nowrap pb-0.5 font-mono text-[11px] text-signal transition-opacity duration-300 ${
            zooming ? "opacity-0" : myDesk ? "opacity-100" : "opacity-35"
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
          style={{ left: `${(cx / W) * 100}%`, top: `${(cy / BASE) * 100}%` }}
        />
        {/* KNOCK KNOCK, comic style, off the side of the window */}
        <AnimatePresence>
          {knocking > 0 && (
            <motion.div
              key={knocking}
              aria-hidden
              className="pointer-events-none absolute z-10 flex -translate-x-full -translate-y-full flex-col items-end gap-0.5 pr-3 font-display-condensed text-[15px] font-extrabold uppercase leading-none tracking-wide text-signal"
              style={{ left: `${(cx / W) * 100}%`, top: `${(MY_WINDOW.y / BASE) * 100}%` }}
              exit={{ opacity: 0, transition: { duration: 0.15 } }}
            >
              {["knock", "knock!"].map((word, i) => (
                <motion.span
                  key={i}
                  initial={{ scale: 0, rotate: i ? 12 : -12, opacity: 0 }}
                  animate={{ scale: [0, 1.35, 1], rotate: i ? [12, -6, 4] : [-12, 6, -4], opacity: 1, x: [0, i ? 3 : -3, 0] }}
                  transition={{ duration: 0.3, delay: i * 0.18 }}
                >
                  {word}
                </motion.span>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      {zooming && (
        <DeskZoom
          anchor={svg}
          ready={ready}
          night={night}
          share={share}
          lit={myDesk}
          onDone={() => {
            setZooming(false);
            busy.current = false;
          }}
        />
      )}
    </figure>
  );
}
