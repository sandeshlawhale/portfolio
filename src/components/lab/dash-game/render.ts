import { COLS, H, PH, PW, ROWS, TILE, W, slideProgress, tileAt, type Game, type Room } from "./engine";

/** The site's theme colours, read from its CSS variables so the game follows night and day. */
export type Palette = {
  bg: string;
  tile: string;
  edge: string;
  spike: string;
  ink: string;
  signal: string;
  dim: string;
};

export function readPalette(el: Element): Palette {
  const css = getComputedStyle(el);
  const v = (name: string, fallback: string) => css.getPropertyValue(name).trim() || fallback;
  return {
    bg: v("--surface", "#16181c"),
    tile: v("--line-2", "#33363d"),
    edge: v("--ink-muted", "#9a9ca3"),
    spike: v("--ink-muted", "#9a9ca3"),
    ink: v("--ink", "#edebe6"),
    signal: v("--signal", "#ff8a2b"),
    dim: v("--ink-faint", "#6e7076"),
  };
}

/**
 * Draws in game pixels (320 × 200) onto a canvas of any size. Every rectangle is snapped to whole
 * device pixels at its scaled position, so the art stays sharp and seamless at 125 % or 150 %
 * display scaling, where a plain stretched image would come out with uneven pixels.
 */
class Pen {
  constructor(
    public ctx: CanvasRenderingContext2D,
    public s: number,
    public ox: number,
    public oy: number,
  ) {}
  X(x: number) {
    return Math.round(this.ox + x * this.s);
  }
  Y(y: number) {
    return Math.round(this.oy + y * this.s);
  }
  rect(x: number, y: number, w: number, h: number) {
    const x0 = this.X(x);
    const y0 = this.Y(y);
    this.ctx.fillRect(x0, y0, Math.max(1, this.X(x + w) - x0), Math.max(1, this.Y(y + h) - y0));
  }
  tri(ax: number, ay: number, bx: number, by: number, cx: number, cy: number) {
    const c = this.ctx;
    c.beginPath();
    c.moveTo(this.X(ax), this.Y(ay));
    c.lineTo(this.X(bx), this.Y(by));
    c.lineTo(this.X(cx), this.Y(cy));
    c.fill();
  }
}

function drawRoom(pen: Pen, room: Room, ox: number, pal: Palette) {
  const c2 = pen.ctx;
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++) {
      const t = room[r][c];
      const x = ox + c * TILE;
      const y = r * TILE;
      if (x <= -TILE || x >= W) continue;
      if (t === "#") {
        c2.fillStyle = pal.tile;
        pen.rect(x, y, TILE, TILE);
        // a light edge wherever the tile faces open air
        c2.fillStyle = pal.edge;
        if (r > 0 && tileAt(room, c, r - 1) !== "#") pen.rect(x, y, TILE, 1);
        if (c > 0 && tileAt(room, c - 1, r) !== "#") pen.rect(x, y, 1, TILE);
        if (c < COLS - 1 && tileAt(room, c + 1, r) !== "#") pen.rect(x + TILE - 1, y, 1, TILE);
        if (r < ROWS - 1 && tileAt(room, c, r + 1) !== "#") pen.rect(x, y + TILE - 1, TILE, 1);
      } else if (t === "^" || t === "v") {
        c2.fillStyle = pal.spike;
        for (let i = 0; i < 2; i++) {
          const sx = x + i * 4;
          if (t === "^") pen.tri(sx, y + TILE, sx + 2, y + 3, sx + 4, y + TILE);
          else pen.tri(sx, y, sx + 2, y + TILE - 3, sx + 4, y);
        }
      }
    }
}

/** The character: a small ink block, squashed and stretched, with its corners clipped. */
function drawBody(pen: Pen, x: number, y: number, sx: number, sy: number, color: string) {
  const w = Math.max(2, Math.round(PW * sx));
  const h = Math.max(2, Math.round(PH * sy));
  const bx = Math.round(x + PW / 2 - w / 2);
  const by = Math.round(y + PH - h);
  pen.ctx.fillStyle = color;
  pen.rect(bx + 1, by, w - 2, h);
  pen.rect(bx, by + 1, w, h - 2);
  return { bx, by, w };
}

/** Draws one frame into the box (ox, oy) at `scale` canvas pixels per game pixel. */
export function render(ctx: CanvasRenderingContext2D, g: Game, pal: Palette, scale: number, ox: number, oy: number, shake: boolean) {
  const pen = new Pen(ctx, scale, ox, oy);
  ctx.save();
  ctx.beginPath();
  ctx.rect(pen.X(0), pen.Y(0), pen.X(W) - pen.X(0), pen.Y(H) - pen.Y(0));
  ctx.clip();
  ctx.fillStyle = pal.bg;
  pen.rect(0, 0, W, H);
  if (shake && g.shake > 0) {
    pen.ox += Math.round(Math.random() * 2 - 1) * scale;
    pen.oy += Math.round(Math.random() * 2 - 1) * scale;
  }

  const k = slideProgress(g);
  let px = g.p.x;
  if (g.slide) {
    drawRoom(pen, g.rooms[g.slide.from], Math.round(-k * W), pal);
    drawRoom(pen, g.rooms[g.slide.to], Math.round((1 - k) * W), pal);
    px += Math.round((1 - k) * W);
  } else drawRoom(pen, g.rooms[g.room], 0, pal);

  // dash afterimages
  for (const gh of g.ghosts) {
    ctx.globalAlpha = (gh.life / 0.22) * 0.5;
    drawBody(pen, gh.x, gh.y, 1, 1, pal.signal);
  }
  ctx.globalAlpha = 1;

  // the eye looks the way you face; the core glows while the dash is ready
  const p = g.p;
  const hidden = g.dead > 0 || (g.slide && g.slide.loop);
  if (!hidden) {
    const { bx, by, w } = drawBody(pen, px, p.y, p.sx, p.sy, pal.ink);
    ctx.fillStyle = pal.bg;
    pen.rect(p.facing > 0 ? bx + w - 2 : bx + 1, by + 2, 1, 2);
    ctx.fillStyle = p.dashes > 0 ? pal.signal : pal.dim;
    pen.rect(Math.round(bx + w / 2 - 1), by + Math.max(4, Math.round((PH * p.sy) / 2)), 2, 2);
  }

  for (const q of g.particles) {
    ctx.globalAlpha = Math.max(0, q.life / q.max);
    ctx.fillStyle = q.tone === 0 ? pal.signal : q.tone === 1 ? pal.ink : pal.dim;
    const size = q.tone === 2 ? 1 : 2;
    pen.rect(Math.round(q.x), Math.round(q.y), size, size);
  }
  ctx.globalAlpha = 1;
  pen.ox = ox;
  pen.oy = oy;

  // which room you're in: a dot each, set into the ceiling
  const current = g.slide ? g.slide.to : g.room;
  for (let i = 0; i < g.rooms.length; i++) {
    ctx.fillStyle = i === current ? pal.signal : i < current ? pal.edge : pal.bg;
    pen.rect(W - 8 - (g.rooms.length - 1 - i) * 6, 6, 3, 3);
  }

  if (g.flash > 0) {
    ctx.globalAlpha = g.flash * 0.35;
    ctx.fillStyle = pal.signal;
    pen.rect(0, 0, W, H);
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}
