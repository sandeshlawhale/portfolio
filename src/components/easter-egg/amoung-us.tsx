"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { markFound } from "./found";
import { useAppContext } from "@/context/AppContext";

/**
 * Easter egg: crewmates adrift in zero gravity. Six clicks on the hero portrait (or "among us"
 * in the command menu) sends one floating in from an edge of the screen. Grab one and throw it:
 * it flies off, bounces off the edges and the other crewmates, and slows back to a lazy drift.
 * They stay until the page reloads, and there's no limit on how many.
 *
 * Motion runs in one requestAnimationFrame loop that writes transforms straight to the DOM, so
 * React only renders when a crewmate is added.
 */

const IMAGES = Array.from({ length: 12 }, (_, i) => `/assets/amoungus/AmoungUs${i + 1}.png`);
const SIZE = 72; // px
const R = SIZE * 0.42; // collision radius, a bit inside the image's transparent edges
const DRIFT = 26; // px/s: the lazy floating speed everything settles back to
const SPIN = 14; // deg/s: the lazy spin everything settles back to
const FRICTION = 0.55; // per second, how fast a throw slows down (space has a little air, here)
const BOUNCE = 0.72;
const MAX_THROW = 2600; // px/s

type Body = {
  x: number; // centre, px
  y: number;
  vx: number;
  vy: number;
  a: number; // rotation, deg
  va: number;
  inside: boolean; // walls only apply once it has floated fully onto the screen
  held: boolean;
  trail: { x: number; y: number; t: number }[]; // recent pointer positions while held, for the throw
  grab: { dx: number; dy: number };
  el: HTMLImageElement | null;
};

type Crew = { id: number; src: string };

const rand = (a: number, b: number) => a + Math.random() * (b - a);

export default function AmongUsEasterEgg() {
  const { amongUsCount, resetAmongUsCount } = useAppContext();
  const [crew, setCrew] = useState<Crew[]>([]);
  const bodies = useRef(new Map<number, Body>());
  const nextId = useRef(0);
  const deck = useRef<string[]>([]);
  const reduce = useRef(false);

  useEffect(() => {
    reduce.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  const spawn = useCallback(() => {
    // Deal the twelve colours out in a shuffled order before any repeats
    if (!deck.current.length) deck.current = [...IMAGES].sort(() => Math.random() - 0.5);
    const src = deck.current.pop()!;
    markFound("among-us");
    const id = nextId.current++;
    const w = window.innerWidth;
    const h = window.innerHeight;
    // Start just off a random edge, aimed at a point somewhere in the middle of the screen
    const edge = Math.floor(Math.random() * 4);
    const x = edge === 0 ? -SIZE : edge === 1 ? w + SIZE : rand(0.15, 0.85) * w;
    const y = edge === 2 ? -SIZE : edge === 3 ? h + SIZE : rand(0.15, 0.85) * h;
    const tx = rand(0.25, 0.75) * w;
    const ty = rand(0.25, 0.75) * h;
    const d = Math.hypot(tx - x, ty - y) || 1;
    const speed = reduce.current ? 0 : rand(170, 240);
    bodies.current.set(id, {
      x: reduce.current ? tx : x,
      y: reduce.current ? ty : y,
      vx: ((tx - x) / d) * speed,
      vy: ((ty - y) / d) * speed,
      a: rand(0, 360),
      va: reduce.current ? 0 : rand(-1, 1) * 90,
      inside: reduce.current,
      held: false,
      trail: [],
      grab: { dx: 0, dy: 0 },
      el: null,
    });
    setCrew((c) => [...c, { id, src }]);
  }, []);

  // Six portrait clicks (or the command menu) set the count to 6: send one in and start counting again
  useEffect(() => {
    if (amongUsCount < 6) return;
    spawn();
    resetAmongUsCount();
  }, [amongUsCount, spawn, resetAmongUsCount]);

  const hasCrew = crew.length > 0;
  useEffect(() => {
    if (!hasCrew) return;
    let raf = 0;
    let last = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const w = window.innerWidth;
      const h = window.innerHeight;
      const list = [...bodies.current.values()];
      const drift = reduce.current ? 0 : DRIFT;
      const spin = reduce.current ? 0 : SPIN;

      for (const b of list) {
        if (b.held) continue;
        // A throw bleeds off towards a slow drift; it never quite stops, it's space
        const k = Math.exp(-FRICTION * dt);
        const speed = Math.hypot(b.vx, b.vy);
        if (speed > drift) {
          const s = Math.max(drift, speed * k) / speed;
          b.vx *= s;
          b.vy *= s;
        } else if (drift && speed < drift * 0.98) {
          const s = speed ? (speed + 8 * dt) / speed : 1;
          if (speed) {
            b.vx *= s;
            b.vy *= s;
          } else {
            b.vx = rand(-1, 1) * drift;
            b.vy = rand(-1, 1) * drift;
          }
        }
        if (Math.abs(b.va) > spin) b.va *= Math.exp(-1.2 * dt);
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.a += b.va * dt;

        if (!b.inside && b.x > R && b.x < w - R && b.y > R && b.y < h - R) b.inside = true;
        if (b.inside) {
          // Bounce off the edges of the window, with a kick of spin
          if (b.x < R || b.x > w - R) {
            b.x = Math.min(w - R, Math.max(R, b.x));
            b.vx = -b.vx * BOUNCE;
            b.va += b.vy * 0.15 * (b.x < w / 2 ? -1 : 1);
          }
          if (b.y < R || b.y > h - R) {
            b.y = Math.min(h - R, Math.max(R, b.y));
            b.vy = -b.vy * BOUNCE;
            b.va += b.vx * 0.15 * (b.y < h / 2 ? 1 : -1);
          }
        }
      }

      // Crewmates bump into each other (equal mass, so they trade speed along the line between them)
      for (let i = 0; i < list.length; i++) {
        for (let j = i + 1; j < list.length; j++) {
          const p = list[i];
          const q = list[j];
          if (!p.inside || !q.inside) continue;
          const dx = q.x - p.x;
          const dy = q.y - p.y;
          const dist = Math.hypot(dx, dy);
          if (!dist || dist >= R * 2) continue;
          const nx = dx / dist;
          const ny = dy / dist;
          if (p.held && q.held) continue;
          // Push them apart: a held one stays put and the other takes the whole push
          const overlap = R * 2 - dist;
          const share = p.held ? 0 : q.held ? 1 : 0.5;
          p.x -= nx * overlap * share;
          p.y -= ny * overlap * share;
          q.x += nx * overlap * (1 - share);
          q.y += ny * overlap * (1 - share);
          const rel = (q.vx - p.vx) * nx + (q.vy - p.vy) * ny;
          if (rel < 0) {
            if (!p.held) {
              p.vx += rel * nx;
              p.vy += rel * ny;
              p.va -= rel * 0.2;
            }
            if (!q.held) {
              q.vx -= rel * nx;
              q.vy -= rel * ny;
              q.va += rel * 0.2;
            }
          }
        }
      }

      for (const b of list) {
        if (b.el) {
          b.el.style.transform = `translate3d(${b.x - SIZE / 2}px, ${b.y - SIZE / 2}px, 0) rotate(${b.a}deg) scale(${b.held ? 1.12 : 1})`;
        }
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [hasCrew]);

  const onPointerDown = (id: number) => (e: React.PointerEvent<HTMLImageElement>) => {
    const b = bodies.current.get(id);
    if (!b) return;
    e.preventDefault();
    try {
      e.currentTarget.setPointerCapture(e.pointerId); // keep the crewmate even if the pointer outruns it
    } catch {}
    b.held = true;
    b.inside = true;
    b.grab = { dx: b.x - e.clientX, dy: b.y - e.clientY };
    b.trail = [{ x: e.clientX, y: e.clientY, t: performance.now() }];
    b.vx = b.vy = 0;
    b.va = rand(-1, 1) * 40; // a startled little wiggle
  };

  const onPointerMove = (id: number) => (e: React.PointerEvent<HTMLImageElement>) => {
    const b = bodies.current.get(id);
    if (!b?.held) return;
    const now = performance.now();
    b.x = e.clientX + b.grab.dx;
    b.y = e.clientY + b.grab.dy;
    b.trail.push({ x: e.clientX, y: e.clientY, t: now });
    b.trail = b.trail.filter((p) => now - p.t < 90);
  };

  const onPointerUp = (id: number) => (e: React.PointerEvent<HTMLImageElement>) => {
    const b = bodies.current.get(id);
    if (!b?.held) return;
    b.held = false;
    // Throw velocity: how far the pointer moved over its last ~90ms
    const now = performance.now();
    const trail = b.trail.filter((p) => now - p.t < 90);
    const first = trail[0];
    const dt = first ? (now - first.t) / 1000 : 0;
    if (first && dt > 0.008) {
      let vx = (e.clientX - first.x) / dt;
      let vy = (e.clientY - first.y) / dt;
      const s = Math.hypot(vx, vy);
      if (s > MAX_THROW) {
        vx *= MAX_THROW / s;
        vy *= MAX_THROW / s;
      }
      b.vx = vx;
      b.vy = vy;
      b.va = (vx - vy) * 0.25; // a hard throw tumbles
    }
    b.trail = [];
  };

  return (
    <>
      {crew.map(({ id, src }) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={id}
          ref={(el) => {
            const b = bodies.current.get(id);
            if (b) b.el = el;
          }}
          src={src}
          alt=""
          aria-hidden
          draggable={false}
          onPointerDown={onPointerDown(id)}
          onPointerMove={onPointerMove(id)}
          onPointerUp={onPointerUp(id)}
          onPointerCancel={onPointerUp(id)}
          className="fixed left-0 top-0 z-50 cursor-grab touch-none select-none drop-shadow-[0_10px_18px_rgb(0_0_0/0.35)] will-change-transform active:cursor-grabbing"
          style={{ width: SIZE, height: SIZE, transform: "translate3d(-200px, -200px, 0)" }}
        />
      ))}
    </>
  );
}
