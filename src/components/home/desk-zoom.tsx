"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { BASE, CityDrawing, MY_WINDOW, W, WIN_H, WIN_W } from "./skyline-city";

/**
 * NOT USED FOR NOW: kept for later. To bring it back, have night-skyline.tsx load it with
 * next/dynamic on a knock on "my desk", passing its skyline <svg> as `anchor` (see this file's
 * history, commit "knocking on my desk window zooms into it").
 *
 * Easter egg, the second half of knocking on "my desk": the camera dives into the window.
 *
 * A full-screen copy of the city starts exactly over the footer skyline (which hides meanwhile),
 * then its viewBox closes in on my window until the window fills most of the screen. The layer sits
 * behind the page (z-index -1, with the body's background cleared while it plays), so the zoom
 * passes behind every heading and link instead of being cut off at the skyline's edges. Inside the
 * window, at its real size: on my night shift, a stick-figure silhouette standing at a desk, bent
 * over a laptop, struggling with something; the rest of the day, the lights are off and the room
 * is empty but for the laptop, its screen still glowing. Then the camera pulls back out.
 *
 * Everything moves in one requestAnimationFrame loop that writes SVG attributes directly.
 */

const ZOOM_IN = 1300; // ms
const HOLD = 6400; // ms at full zoom
const ZOOM_OUT = 1200; // ms
const TOTAL = ZOOM_IN + HOLD + ZOOM_OUT;
const FILL = 0.62; // share of the screen's height the window fills, zoomed in

// The scene is drawn in its own room-sized space; the window shows only part of it, from the
// waist up, the way you'd see someone through a window from outside
const VIEW = { x: 52, y: 12.5, w: 100, h: 137.5 }; // that part (the window's own 3.2:4.4 shape)
const SX = WIN_W / VIEW.w;
const FLOOR = 200;
const INK = "#1d1108"; // silhouette
const ROOM = "#f2a654"; // lamplight behind the blind

type Pt = [number, number];
type Pose = { hip: Pt; shoulder: Pt; head: Pt; elbowA: Pt; handA: Pt; elbowB: Pt; handB: Pt };

// Standing on the left, bent a little over the desk on the right, eyes on the laptop
const POSES: Record<string, Pose> = {
  type: { hip: [54, 142], shoulder: [80, 88], head: [96, 70], elbowA: [90, 112], handA: [108, 126], elbowB: [97, 114], handB: [118, 127] },
  scratch: { hip: [54, 142], shoulder: [78, 86], head: [92, 68], elbowA: [106, 78], handA: [96, 56], elbowB: [97, 114], handB: [116, 127] },
  lean: { hip: [58, 142], shoulder: [88, 96], head: [107, 84], elbowA: [97, 118], handA: [103, 129], elbowB: [103, 120], handB: [113, 129] },
  palm: { hip: [54, 142], shoulder: [78, 90], head: [90, 79], elbowA: [101, 103], handA: [95, 79], elbowB: [95, 116], handB: [112, 127] },
};

// [ms from the start, pose]: two keys with the same pose hold it, different ones blend
const KEYS: [number, keyof typeof POSES][] = [
  [0, "type"],
  [2300, "type"],
  [2700, "scratch"],
  [3900, "scratch"],
  [4300, "lean"],
  [5200, "lean"],
  [5600, "palm"],
  [6600, "palm"],
  [7000, "type"],
  [TOTAL, "type"],
];

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const mix = (a: Pt, b: Pt, t: number): Pt => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

function poseAt(ms: number): { pose: Pose; name: string } {
  let i = 0;
  while (i < KEYS.length - 2 && ms >= KEYS[i + 1][0]) i++;
  const [t0, a] = KEYS[i];
  const [t1, b] = KEYS[i + 1];
  const t = ease(Math.min(1, Math.max(0, (ms - t0) / (t1 - t0))));
  const A = POSES[a];
  const B = POSES[b];
  const pose = Object.fromEntries(Object.keys(A).map((k) => [k, mix(A[k as keyof Pose], B[k as keyof Pose], t)])) as Pose;
  return { pose, name: a === b ? a : "" };
}

/** The figure at a moment: the pose plus the small, restless movements of being stuck. */
function figureAt(ms: number, still: boolean) {
  const { pose, name } = poseAt(ms);
  const p = { ...pose };
  if (!still) {
    if (name === "type") {
      const frantic = ms > 7000; // the last stretch: typing like it'll fix it
      const amp = frantic ? 2.4 : 1.3;
      const f = frantic ? 0.09 : 0.05;
      p.handA = [p.handA[0], p.handA[1] - Math.abs(Math.sin(ms * f)) * amp];
      p.handB = [p.handB[0], p.handB[1] - Math.abs(Math.sin(ms * f + 1.7)) * amp];
      p.head = [p.head[0], p.head[1] + Math.sin(ms * 0.004) * 0.8];
    }
    if (name === "scratch") {
      p.handA = [p.handA[0] + Math.sin(ms * 0.03) * 3, p.handA[1] + Math.cos(ms * 0.03) * 1.2];
      p.head = [p.head[0] + Math.sin(ms * 0.005) * 1.2, p.head[1]];
    }
    if (name === "lean") p.head = [p.head[0] + Math.sin(ms * 0.006) * 0.8, p.head[1]];
    if (name === "palm") {
      const shake = Math.sin(ms * 0.012) * 1.6;
      p.head = [p.head[0] + shake, p.head[1]];
      p.handA = [p.handA[0] + shake, p.handA[1]];
    }
  }
  const [hx, hy] = p.hip;
  const d = [
    // legs, knees a touch bent
    `M${hx} ${hy} L${hx - 9} ${172} L${40} ${FLOOR}`,
    `M${hx} ${hy} L${hx + 7} ${172} L${66} ${FLOOR}`,
    // a long torso, up to the neck
    `M${hx} ${hy} L${p.shoulder[0]} ${p.shoulder[1]} L${lerp(p.shoulder[0], p.head[0], 0.55)} ${lerp(p.shoulder[1], p.head[1], 0.55)}`,
    // long arms
    `M${p.shoulder[0]} ${p.shoulder[1]} L${p.elbowA[0]} ${p.elbowA[1]} L${p.handA[0]} ${p.handA[1]}`,
    `M${p.shoulder[0]} ${p.shoulder[1]} L${p.elbowB[0]} ${p.elbowB[1]} L${p.handB[0]} ${p.handB[1]}`,
  ].join(" ");
  return { d, head: p.head };
}

export default function DeskZoom({
  anchor,
  ready,
  night,
  share,
  lit,
  onDone,
}: {
  anchor: React.RefObject<SVGSVGElement | null>; // the footer skyline: where the zoom starts and ends
  ready: boolean;
  night: boolean;
  share: number;
  lit: boolean; // my night shift: the lamp on and me at the desk. Otherwise an empty, dark room
  onDone: () => void;
}) {
  const svg = useRef<SVGSVGElement>(null);
  const scene = useRef<SVGGElement>(null);
  const glow = useRef<SVGEllipseElement>(null);
  const body = useRef<SVGPathElement>(null);
  const head = useRef<SVGCircleElement>(null);
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  }, [onDone]);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const root = document.documentElement;
    const cx = MY_WINDOW.x + WIN_W / 2;
    const cy = MY_WINDOW.y + WIN_H / 2;
    const start = performance.now();
    let raf = 0;
    let s1 = 0; // the zoomed-in scale, set on the first frame

    const frame = (now: number) => {
      const t = now - start;
      const box = anchor.current?.getBoundingClientRect();
      const el = svg.current;
      if (!box || !el || t >= TOTAL) {
        done.current();
        return;
      }
      const vw = window.innerWidth;
      const vh = window.innerHeight;

      // How far in the camera is: 0 = the footer skyline as it sits, 1 = the window fills the screen
      let z = t < ZOOM_IN ? ease(t / ZOOM_IN) : t < ZOOM_IN + HOLD ? 1 : ease(1 - (t - ZOOM_IN - HOLD) / ZOOM_OUT);
      if (reduce) z = 1;

      // The window stays where it is on the page and the camera only zooms, around it. The scale
      // climbs geometrically (a steady dive). Re-measured every frame, so scrolling is fine.
      const s0 = box.width / W;
      const px = box.left + cx * s0;
      const py = box.top + cy * s0;
      // As big as FILL allows while the whole window stays on screen where it is
      if (!s1) s1 = Math.max(s0, Math.min((vh * FILL) / WIN_H, (2 * Math.min(py, vh - py) * 0.94) / WIN_H, (2 * Math.min(px, vw - px) * 0.94) / WIN_W));
      const s = s0 * Math.pow(s1 / s0, z);
      // From the first frame, lined up: this layer stands in for the footer skyline (hidden by
      // globals.css), and the body's background steps aside so the layer shows behind the page
      root.dataset.deskZoom = "";
      el.style.width = `${vw}px`;
      el.style.height = `${vh}px`;
      el.setAttribute("viewBox", `${cx - px / s} ${cy - py / s} ${vw / s} ${vh / s}`);
      // Reduced motion: no dive, the zoomed view fades in and out instead
      el.style.opacity = reduce ? String(Math.min(1, t / 300, (TOTAL - t) / 300)) : "1";

      // The room comes into view as the window grows; off shift, the laptop's screen breathes softly
      if (scene.current) scene.current.style.opacity = String(Math.min(1, Math.max(0, (z - 0.2) / 0.35)));
      glow.current?.style.setProperty("opacity", String(0.8 + Math.sin(t * 0.0025) * 0.15));

      const fig = figureAt(t, reduce);
      body.current?.setAttribute("d", fig.d);
      head.current?.setAttribute("cx", String(fig.head[0]));
      head.current?.setAttribute("cy", String(fig.head[1]));

      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      delete root.dataset.deskZoom;
    };
  }, [anchor, lit]);

  return createPortal(
    <svg
      ref={svg}
      aria-hidden
      preserveAspectRatio="none"
      className="pointer-events-none fixed left-0 top-0 text-ink"
      style={{ zIndex: -1, opacity: 0 }} // shown from the first frame, once it's sized and lined up
      viewBox={`0 0 ${W} ${BASE}`}
    >
      <defs>
        <radialGradient id="desk-screen">
          <stop offset="0" stopColor="#cfe0ff" stopOpacity={0.95} />
          <stop offset="0.4" stopColor="#8fb0e8" stopOpacity={0.4} />
          <stop offset="1" stopColor="#7f9fd8" stopOpacity={0} />
        </radialGradient>
        <clipPath id="desk-window">
          <rect x={VIEW.x} y={VIEW.y} width={VIEW.w} height={VIEW.h} />
        </clipPath>
      </defs>
      <CityDrawing
        ready={ready}
        night={night}
        share={share}
        myDesk={lit}
        deskSlot={
          <g
            ref={scene}
            transform={`translate(${MY_WINDOW.x} ${MY_WINDOW.y}) scale(${SX}) translate(${-VIEW.x} ${-VIEW.y})`}
            clipPath="url(#desk-window)"
            style={{ opacity: 0 }}
          >
            {/* lamplight, a blind rolled halfway up, a lamp hanging over the desk, a note on the wall;
                off shift the lamp is off, and the room is barely there */}
            <g opacity={lit ? 1 : 0.1}>
            <rect x={0} y={0} width={160} height={220} fill={ROOM} />
            <g stroke="#d98a3c" strokeWidth={1} opacity={0.5}>
              {Array.from({ length: 4 }, (_, i) => (
                <path key={i} d={`M0 ${16 + i * 6} L160 ${16 + i * 6}`} />
              ))}
            </g>
            <path d="M52 39 L152 39" stroke="#c97a30" strokeWidth={2.5} />
            <path d="M68 39 L68 46" stroke="#c97a30" strokeWidth={1.2} />
            <circle cx={68} cy={47.5} r={1.6} fill="#c97a30" />
            <rect x={60} y={58} width={13} height={12} fill="#e0913f" transform="rotate(-6 66 64)" />
            <g fill={INK} stroke={INK} strokeLinecap="round" strokeLinejoin="round">
              <path d="M132 12 L132 44" strokeWidth={1.5} fill="none" />
              <path d="M123 54 L127 44 L137 44 L141 54 Z" strokeWidth={1.5} />
            </g>
            </g>
            {/* off shift: the laptop left open, its screen's light on the wall behind the desk */}
            {!lit && <ellipse ref={glow} cx={130} cy={112} rx={44} ry={34} fill="url(#desk-screen)" />}
            <g fill={INK} stroke={INK} strokeLinecap="round" strokeLinejoin="round">
              {/* the desk, on the right, and the laptop on it, screen towards him */}
              <path d={`M88 131 L158 131 M95 131 L95 ${FLOOR} M151 131 L151 ${FLOOR}`} strokeWidth={5} fill="none" />
              <path d="M101 127.5 L135 127.5" strokeWidth={4} fill="none" />
              <path d="M134 127 L145 98" strokeWidth={4.5} fill="none" />
              {!lit && <path d="M131.6 125.5 L142.4 97.5" stroke="#e4eeff" strokeWidth={1.4} fill="none" />}
              {/* him: a stick figure with a round head */}
              {lit && (
                <>
                  <path ref={body} d="" strokeWidth={6.5} fill="none" />
                  <circle ref={head} cx={96} cy={70} r={12.5} stroke="none" />
                </>
              )}
            </g>
            {/* from outside: a faint reflection on the glass, then the frame and the sill */}
            <path d="M58 150 L96 12 M66 150 L104 12" stroke="#fff" strokeWidth={5} opacity={0.07} />
            <rect x={VIEW.x} y={VIEW.y} width={VIEW.w} height={VIEW.h} fill="none" stroke="#141414" strokeWidth={5} />
            <path d={`M${VIEW.x} ${VIEW.y + VIEW.h - 2} L${VIEW.x + VIEW.w} ${VIEW.y + VIEW.h - 2}`} stroke="#141414" strokeWidth={8} />
          </g>
        }
      />
    </svg>,
    document.body
  );
}
