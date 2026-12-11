"use client";

import { useEffect, useRef, useState } from "react";
import { createGame, DT, H, step, W, type Input } from "./engine";
import { readPalette, render } from "./render";
import ROOMS from "./rooms";

const LEFT = ["ArrowLeft", "KeyA"];
const RIGHT = ["ArrowRight", "KeyD"];
const UP = ["ArrowUp", "KeyW"];
const DOWN = ["ArrowDown", "KeyS"];
const JUMP = ["Space", "KeyC", "KeyZ", "KeyJ"];
const DASH = ["ShiftLeft", "ShiftRight", "KeyX", "KeyK"];
const KEYS = new Set([...LEFT, ...RIGHT, ...UP, ...DOWN, ...JUMP, ...DASH]);

/**
 * A wordless mini platformer for a Lab card: run, jump, dash, and clear the rooms.
 * It only takes the keyboard once you click into it (Esc or clicking away lets go), and it only
 * runs while it has focus and is on screen. On touch screens it stays a still picture.
 */
export default function DashGame() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [active, setActive] = useState(false);
  const [touch, setTouch] = useState(false);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    setTouch(window.matchMedia("(hover: none) and (pointer: coarse)").matches);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

    const game = createGame(ROOMS);
    const keys = new Set<string>();
    let palette = readPalette(document.documentElement);
    let focused = false;
    let onScreen = true;
    let raf = 0;
    let last = 0;
    let acc = 0;

    // The room sits inset in the card like a little screen, as large as fits
    const draw = () => {
      const bw = canvas.width;
      const bh = canvas.height;
      const inset = 14 * (window.devicePixelRatio || 1);
      const scale = Math.max(0.1, Math.min((bw - inset * 2) / W, (bh - inset * 2) / H));
      ctx.fillStyle = palette.bg;
      ctx.fillRect(0, 0, bw, bh);
      render(ctx, game, palette, scale, Math.round((bw - W * scale) / 2), Math.round((bh - H * scale) / 2), !reduce.matches);
    };

    const pad = () => {
      const pads = navigator.getGamepads?.() ?? [];
      for (const gp of pads) if (gp && gp.connected) return gp;
      return null;
    };

    const readInput = (): Input => {
      const has = (list: string[]) => list.some((k) => keys.has(k));
      let x = (has(RIGHT) ? 1 : 0) - (has(LEFT) ? 1 : 0);
      let y = (has(DOWN) ? 1 : 0) - (has(UP) ? 1 : 0);
      let jump = has(JUMP);
      let dash = has(DASH);
      const gp = pad();
      if (gp) {
        const b = (i: number) => !!gp.buttons[i]?.pressed;
        const ax = gp.axes[0] ?? 0;
        const ay = gp.axes[1] ?? 0;
        if (b(14) || ax < -0.4) x = -1;
        if (b(15) || ax > 0.4) x = 1;
        if (b(12) || ay < -0.4) y = -1;
        if (b(13) || ay > 0.4) y = 1;
        jump = jump || b(0) || b(3);
        dash = dash || b(1) || b(2) || b(5) || b(7);
      }
      return { x, y, jump, dash };
    };

    const frame = (t: number) => {
      const dt = last ? Math.min(0.1, (t - last) / 1000) : DT;
      last = t;
      acc += dt;
      while (acc >= DT) {
        step(game, readInput());
        acc -= DT;
      }
      draw();
      raf = requestAnimationFrame(frame);
    };

    // Runs only while it has focus, is on screen and the tab is visible
    const sync = () => {
      const run = focused && onScreen && !document.hidden;
      if (run && !raf) {
        last = 0;
        acc = 0;
        raf = requestAnimationFrame(frame);
      } else if (!run && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
        draw();
      }
    };

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.max(1, Math.round(wrap.clientWidth * dpr));
      canvas.height = Math.max(1, Math.round(wrap.clientHeight * dpr));
      draw();
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Escape") {
        canvas.blur();
        return;
      }
      if (!KEYS.has(e.code) || e.ctrlKey || e.metaKey || e.altKey) return;
      e.preventDefault();
      e.stopPropagation(); // the site's own shortcuts (and the Konami code) don't see game keys
      keys.add(e.code);
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (!KEYS.has(e.code)) return;
      e.preventDefault();
      e.stopPropagation();
      keys.delete(e.code);
    };
    const onFocus = () => {
      focused = true;
      setActive(true);
      sync();
    };
    const onBlur = () => {
      focused = false;
      keys.clear();
      setActive(false);
      sync();
    };

    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      sync();
    });
    io.observe(wrap);
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    // follow the night and day themes
    const mo = new MutationObserver(() => {
      palette = readPalette(document.documentElement);
      draw();
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "class", "style"] });

    canvas.addEventListener("keydown", onKeyDown);
    canvas.addEventListener("keyup", onKeyUp);
    canvas.addEventListener("focus", onFocus);
    canvas.addEventListener("blur", onBlur);
    document.addEventListener("visibilitychange", sync);
    resize();

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      mo.disconnect();
      canvas.removeEventListener("keydown", onKeyDown);
      canvas.removeEventListener("keyup", onKeyUp);
      canvas.removeEventListener("focus", onFocus);
      canvas.removeEventListener("blur", onBlur);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  return (
    <div ref={wrapRef} className="relative h-full min-h-[240px] overflow-hidden rounded-[14px] bg-surface">
      <canvas
        ref={canvasRef}
        tabIndex={-1}
        aria-label="Mini platformer. Arrow keys to move, Space to jump, Shift to dash, Escape to stop."
        className="absolute inset-0 h-full w-full outline-none"
        onMouseDown={(e) => {
          e.preventDefault();
          e.currentTarget.focus();
        }}
      />
      {!active && !touch && (
        <button
          type="button"
          aria-label="Play the mini platformer"
          onClick={() => canvasRef.current?.focus()}
          className="group absolute inset-0 flex flex-col items-center justify-center gap-4 bg-[color-mix(in_srgb,var(--surface)_55%,transparent)] focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-signal"
        >
          <span className="grid size-12 place-items-center rounded-full border border-line-2 bg-surface text-ink transition-colors duration-300 group-hover:border-signal group-hover:text-signal">
            <svg viewBox="0 0 12 12" className="ml-0.5 size-3.5" aria-hidden>
              <path d="M2 1 L11 6 L2 11 Z" fill="currentColor" />
            </svg>
          </span>
          <span className="flex items-center gap-1.5 font-mono text-[11px] text-mutedText" aria-hidden>
            <kbd className="grid h-5 min-w-5 place-items-center rounded border border-line-2 bg-surface px-1">←</kbd>
            <kbd className="grid h-5 min-w-5 place-items-center rounded border border-line-2 bg-surface px-1">→</kbd>
            <kbd className="ml-2 h-5 w-12 rounded border border-line-2 bg-surface" />
            <kbd className="ml-2 grid h-5 min-w-5 place-items-center rounded border border-line-2 bg-surface px-1">⇧</kbd>
          </span>
        </button>
      )}
    </div>
  );
}
