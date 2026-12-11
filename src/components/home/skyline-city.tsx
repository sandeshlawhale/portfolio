"use client";

/**
 * The skyline's drawing, shared by the footer skyline and the zoom into "my desk" (desk-zoom.tsx):
 * the city plan, and a component that draws it in SVG units (W×BASE). Every stroke keeps its
 * width at any zoom.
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

export const WIN_W = 3.2;
export const WIN_H = 4.4;

export { W, BASE, CITY, MY_WINDOW, NIGHT_START, NIGHT_END };

export function CityDrawing({
  ready,
  night,
  share,
  myDesk,
  deskSlot,
}: {
  ready: boolean; // the browser knows the time (until then every light is off)
  night: boolean;
  share: number; // share of the city's windows lit
  myDesk: boolean;
  deskSlot?: React.ReactNode; // drawn over the windows: the scene inside mine
}) {
  return (
    <>
        {/* Sky: a sun by day, a moon and a few stars at night */}
        <g fill="none" stroke="currentColor" strokeWidth={1} vectorEffect="non-scaling-stroke">
          <path
            d="M372 26 a12 12 0 1 0 10 18 a9 9 0 1 1 -10 -18"
            vectorEffect="non-scaling-stroke"
            className="transition-opacity duration-1000"
            opacity={night ? 1 : 0}
          />
          <g className="transition-opacity duration-1000" opacity={ready && !night ? 0.8 : 0}>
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
              width={WIN_W}
              height={WIN_H}
              strokeWidth={0.5}
              vectorEffect="non-scaling-stroke"
              className={`transition-[fill-opacity,stroke-opacity] duration-1000 ${
                w.mine ? "fill-signal" : "fill-[#ffb85c] day:fill-[#d9861c]"
              } stroke-current`}
              style={{ transitionDelay: `${Math.round(w.t * 1500)}ms` }}
              fillOpacity={on ? (w.mine ? 1 : 0.55 + w.t * 0.4) : 0}
              strokeOpacity={on ? 0 : 0.18}
            />
          );
        })}
        {deskSlot}

    </>
  );
}
