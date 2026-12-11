/**
 * The Lab's mini platformer: run, jump and one dash, through a few rooms in a row.
 * Pure game logic, no DOM: `step` advances one fixed 1/60 s tick, `render.ts` draws the state.
 * Positions are whole pixels with a sub-pixel remainder, and every move is checked a pixel at a
 * time against the tile grid, so the character never clips into a wall at speed.
 */

export const TILE = 8;
export const COLS = 40;
export const ROWS = 25;
export const W = COLS * TILE; // 320
export const H = ROWS * TILE; // 200
export const DT = 1 / 60;

/** A room is 25 rows of 40 tiles: `#` solid, `^` spikes on the floor, `v` spikes on the ceiling, `P` where you start. */
export type Room = string[];

export type Input = { x: number; y: number; jump: boolean; dash: boolean };

// Feel. Speeds in px/s, times in s.
const RUN = 90;
const ACCEL_GROUND = 1000;
const ACCEL_AIR = 650;
const DECEL_OVERSPEED = 400; // how fast dash momentum bleeds off when you keep holding the way you dashed
const GRAVITY = 900;
const MAX_FALL = 170;
const APEX_THRESHOLD = 40; // under this vertical speed, holding jump halves gravity: the float at the top
const JUMP = 120;
const JUMP_H_BOOST = 20;
const VAR_JUMP = 0.15; // holding jump keeps full upward speed for this long: tap for a hop, hold for a full jump
const COYOTE = 0.08; // you can still jump this long after walking off a ledge
const JUMP_BUFFER = 0.1; // a jump pressed this long before landing still counts
const DASH_BUFFER = 0.08;
const DASH_SPEED = 220;
const DASH_TIME = 0.15;
const DASH_END = 140; // speed left over when the dash ends
const DASH_COOLDOWN = 0.2;
const DASH_FREEZE = 0.04; // the game holds still for a beat as the dash fires
const DASH_JUMP_X = 200; // jumping out of a ground dash keeps the speed
const DEATH_TIME = 0.45;
const SLIDE_TIME = 0.4;

export const PW = 6; // hitbox
export const PH = 9;

export type Particle = { x: number; y: number; vx: number; vy: number; life: number; max: number; tone: 0 | 1 | 2; grav: number };
export type Ghost = { x: number; y: number; facing: number; life: number };

export type Player = {
  x: number;
  y: number;
  rx: number;
  ry: number;
  vx: number;
  vy: number;
  facing: number;
  onGround: boolean;
  dashes: number;
  dashTime: number;
  dashX: number;
  dashY: number;
  dashCool: number;
  varJump: number;
  coyote: number;
  jumpBuf: number;
  dashBuf: number;
  sx: number; // squash and stretch, 1 is at rest
  sy: number;
  ghostTimer: number;
};

export type Game = {
  rooms: Room[];
  room: number;
  spawnX: number;
  spawnY: number;
  p: Player;
  freeze: number;
  dead: number; // > 0 while the death burst plays
  slide: { from: number; to: number; t: number; loop: boolean } | null;
  particles: Particle[];
  ghosts: Ghost[];
  shake: number;
  flash: number;
  deaths: number;
  prevJump: boolean;
  prevDash: boolean;
  time: number;
};

const sign = (n: number) => (n > 0 ? 1 : n < 0 ? -1 : 0);
const approach = (v: number, target: number, amount: number) =>
  v < target ? Math.min(v + amount, target) : Math.max(v - amount, target);

export function tileAt(room: Room, c: number, r: number): string {
  if (c < 0 || r < 0) return "#"; // the left edge and the ceiling are walls
  if (c >= COLS || r >= ROWS) return "."; // the right edge is the way out, the bottom is a fall
  return room[r][c];
}

function solidAt(room: Room, px: number, py: number, w: number, h: number): boolean {
  const c0 = Math.floor(px / TILE);
  const c1 = Math.floor((px + w - 1) / TILE);
  const r0 = Math.floor(py / TILE);
  const r1 = Math.floor((py + h - 1) / TILE);
  for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) if (tileAt(room, c, r) === "#") return true;
  return false;
}

function findSpawn(room: Room): { x: number; y: number } {
  for (let r = 0; r < ROWS; r++) {
    const c = room[r].indexOf("P");
    if (c >= 0) return { x: c * TILE + (TILE - PW) / 2, y: (r + 1) * TILE - PH };
  }
  return { x: 8, y: 8 };
}

function freshPlayer(x: number, y: number): Player {
  return {
    x, y, rx: 0, ry: 0, vx: 0, vy: 0, facing: 1, onGround: false,
    dashes: 1, dashTime: 0, dashX: 0, dashY: 0, dashCool: 0,
    varJump: 0, coyote: 0, jumpBuf: 0, dashBuf: 0, sx: 1, sy: 1, ghostTimer: 0,
  };
}

export function createGame(rooms: Room[]): Game {
  const s = findSpawn(rooms[0]);
  return {
    rooms, room: 0, spawnX: s.x, spawnY: s.y, p: freshPlayer(s.x, s.y),
    freeze: 0, dead: 0, slide: null, particles: [], ghosts: [], shake: 0, flash: 0,
    deaths: 0, prevJump: false, prevDash: false, time: 0,
  };
}

function burst(g: Game, x: number, y: number, n: number, speed: number, tones: (0 | 1 | 2)[], grav = 0) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + Math.random() * 0.4;
    const s = speed * (0.6 + Math.random() * 0.6);
    const max = 0.3 + Math.random() * 0.25;
    g.particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: max, max, tone: tones[i % tones.length], grav });
  }
}

function dust(g: Game, x: number, y: number) {
  for (let i = 0; i < 4; i++) {
    const max = 0.2 + Math.random() * 0.15;
    g.particles.push({ x: x + (Math.random() - 0.5) * 6, y, vx: (Math.random() - 0.5) * 40, vy: -Math.random() * 20, life: max, max, tone: 2, grav: 0 });
  }
}

function die(g: Game) {
  const p = g.p;
  g.dead = DEATH_TIME;
  g.deaths++;
  g.shake = 0.15;
  burst(g, p.x + PW / 2, p.y + PH / 2, 10, 90, [0, 1]);
}

function respawn(g: Game) {
  g.p = freshPlayer(g.spawnX, g.spawnY);
  g.p.sx = 0.4;
  g.p.sy = 1.6;
  g.ghosts = [];
}

/** Moves the player a pixel at a time; returns false if a wall stopped it. */
function moveX(g: Game, amount: number): boolean {
  const p = g.p;
  const room = g.rooms[g.room];
  p.rx += amount;
  let move = Math.round(p.rx);
  p.rx -= move;
  const s = sign(move);
  while (move !== 0) {
    if (!solidAt(room, p.x + s, p.y, PW, PH)) {
      p.x += s;
      move -= s;
      continue;
    }
    // A dash that clips the lip of a ledge pops up over it
    if (p.dashTime > 0 && p.dashY === 0) {
      let nudged = false;
      for (let up = 1; up <= 3; up++) {
        if (!solidAt(room, p.x + s, p.y - up, PW, PH)) {
          p.y -= up;
          p.x += s;
          move -= s;
          nudged = true;
          break;
        }
      }
      if (nudged) continue;
    }
    p.rx = 0;
    return false;
  }
  return true;
}

function moveY(g: Game, amount: number): boolean {
  const p = g.p;
  const room = g.rooms[g.room];
  p.ry += amount;
  let move = Math.round(p.ry);
  p.ry -= move;
  const s = sign(move);
  while (move !== 0) {
    if (!solidAt(room, p.x, p.y + s, PW, PH)) {
      p.y += s;
      move -= s;
      continue;
    }
    // Bumping the corner of a ceiling on the way up slides you round it
    if (s < 0) {
      let nudged = false;
      for (const dx of [1, -1, 2, -2, 3, -3]) {
        if (!solidAt(room, p.x + dx, p.y - 1, PW, PH)) {
          p.x += dx;
          p.y -= 1;
          move -= s;
          nudged = true;
          break;
        }
      }
      if (nudged) continue;
    }
    p.ry = 0;
    return false;
  }
  return true;
}

function touchingSpikes(g: Game): boolean {
  const p = g.p;
  const room = g.rooms[g.room];
  const c0 = Math.floor(p.x / TILE);
  const c1 = Math.floor((p.x + PW - 1) / TILE);
  const r0 = Math.floor(p.y / TILE);
  const r1 = Math.floor((p.y + PH - 1) / TILE);
  for (let r = r0; r <= r1; r++)
    for (let c = c0; c <= c1; c++) {
      const t = tileAt(room, c, r);
      if (t !== "^" && t !== "v") continue;
      // only the pointed half of the tile hurts, and only when you move into it
      const top = t === "^" ? r * TILE + 5 : r * TILE;
      const bottom = t === "^" ? (r + 1) * TILE : r * TILE + 3;
      const left = c * TILE + 1;
      const right = (c + 1) * TILE - 1;
      const overlap = p.x < right && p.x + PW > left && p.y < bottom && p.y + PH > top;
      if (overlap && (t === "^" ? p.vy >= 0 : p.vy <= 0)) return true;
    }
  return false;
}

function updateEffects(g: Game, dt: number) {
  for (const q of g.particles) {
    q.life -= dt;
    q.vy += q.grav * dt;
    q.x += q.vx * dt;
    q.y += q.vy * dt;
    q.vx *= 0.92;
    q.vy *= 0.92;
  }
  g.particles = g.particles.filter((q) => q.life > 0);
  for (const gh of g.ghosts) gh.life -= dt;
  g.ghosts = g.ghosts.filter((gh) => gh.life > 0);
  g.shake = Math.max(0, g.shake - dt);
  g.flash = Math.max(0, g.flash - dt);
  const p = g.p;
  p.sx = approach(p.sx, 1, dt * 4);
  p.sy = approach(p.sy, 1, dt * 4);
}

export function slideProgress(g: Game): number {
  if (!g.slide) return 0;
  const t = Math.min(1, g.slide.t / SLIDE_TIME);
  return 1 - Math.pow(1 - t, 3);
}

/** One fixed tick. */
export function step(g: Game, input: Input) {
  const dt = DT;
  g.time += dt;
  const jumpPressed = input.jump && !g.prevJump;
  const dashPressed = input.dash && !g.prevDash;
  g.prevJump = input.jump;
  g.prevDash = input.dash;
  updateEffects(g, dt);

  if (g.slide) {
    g.slide.t += dt;
    if (g.slide.t >= SLIDE_TIME) {
      g.room = g.slide.to;
      const s = findSpawn(g.rooms[g.room]);
      g.spawnX = s.x;
      g.spawnY = s.y;
      if (g.slide.loop) respawn(g);
      g.slide = null;
    }
    return;
  }

  if (g.dead > 0) {
    g.dead -= dt;
    if (g.dead <= 0) respawn(g);
    return;
  }

  if (g.freeze > 0) {
    g.freeze -= dt;
    return;
  }

  const p = g.p;
  const room = g.rooms[g.room];
  const wasGround = p.onGround;
  p.onGround = solidAt(room, p.x, p.y + 1, PW, PH);

  if (p.onGround) {
    p.coyote = COYOTE;
    if (p.dashTime <= 0 && p.dashCool <= 0.1) p.dashes = 1;
    if (!wasGround && p.dashTime <= 0) {
      p.sx = 1.35;
      p.sy = 0.65;
      dust(g, p.x + PW / 2, p.y + PH);
    }
  } else p.coyote = Math.max(0, p.coyote - dt);

  p.jumpBuf = jumpPressed ? JUMP_BUFFER : Math.max(0, p.jumpBuf - dt);
  p.dashBuf = dashPressed ? DASH_BUFFER : Math.max(0, p.dashBuf - dt);
  p.dashCool = Math.max(0, p.dashCool - dt);

  // Start a dash
  if (p.dashBuf > 0 && p.dashes > 0 && p.dashCool <= 0) {
    let dx = sign(input.x);
    const dy = sign(input.y);
    if (!dx && !dy) dx = p.facing;
    const len = Math.hypot(dx, dy);
    p.dashX = dx / len;
    p.dashY = dy / len;
    p.dashes = 0;
    p.dashBuf = 0;
    p.dashTime = DASH_TIME;
    p.dashCool = DASH_COOLDOWN;
    p.varJump = 0;
    p.vx = p.dashX * DASH_SPEED;
    p.vy = p.dashY * DASH_SPEED;
    if (dx) p.facing = dx;
    // stretch along the dash
    p.sx = dy ? 0.7 : 1.4;
    p.sy = dy ? 1.4 : 0.7;
    p.ghostTimer = 0;
    g.freeze = DASH_FREEZE;
    g.shake = Math.max(g.shake, 0.06);
    return;
  }

  if (p.dashTime > 0) {
    p.dashTime -= dt;
    p.vx = p.dashX * DASH_SPEED;
    p.vy = p.dashY * DASH_SPEED;
    p.ghostTimer -= dt;
    if (p.ghostTimer <= 0) {
      g.ghosts.push({ x: p.x, y: p.y, facing: p.facing, life: 0.22 });
      p.ghostTimer = 0.03;
    }
    // jumping out of a dash along the ground keeps its speed
    if (p.jumpBuf > 0 && p.coyote > 0 && p.dashY >= 0) {
      p.dashTime = 0;
      p.vx = (p.dashX || p.facing) * DASH_JUMP_X;
      p.vy = -JUMP;
      p.varJump = VAR_JUMP;
      p.jumpBuf = 0;
      p.coyote = 0;
      p.sx = 0.7;
      p.sy = 1.3;
      dust(g, p.x + PW / 2, p.y + PH);
    } else if (p.dashTime <= 0) {
      p.vx = p.dashX * DASH_END;
      p.vy = p.dashY * DASH_END * (p.dashY < 0 ? 0.6 : 1);
    }
  } else {
    // Run
    const target = sign(input.x) * RUN;
    if (Math.abs(p.vx) > RUN && sign(p.vx) === sign(input.x)) p.vx = approach(p.vx, target, DECEL_OVERSPEED * dt);
    else p.vx = approach(p.vx, target, (p.onGround ? ACCEL_GROUND : ACCEL_AIR) * dt);
    if (input.x) p.facing = sign(input.x);

    // Fall, floating a little at the top while jump is held
    const grav = Math.abs(p.vy) < APEX_THRESHOLD && input.jump ? GRAVITY / 2 : GRAVITY;
    p.vy = Math.min(MAX_FALL, p.vy + grav * dt);

    if (p.varJump > 0) {
      if (input.jump) {
        p.vy = Math.min(p.vy, -JUMP);
        p.varJump -= dt;
      } else p.varJump = 0;
    }

    // Jump
    if (p.jumpBuf > 0 && p.coyote > 0) {
      p.vy = -JUMP;
      p.vx += sign(input.x) * JUMP_H_BOOST;
      p.varJump = VAR_JUMP;
      p.jumpBuf = 0;
      p.coyote = 0;
      p.sx = 0.7;
      p.sy = 1.3;
      dust(g, p.x + PW / 2, p.y + PH);
    }
  }

  if (!moveX(g, p.vx * dt)) p.vx = 0;
  if (!moveY(g, p.vy * dt)) {
    if (p.vy < 0) p.varJump = 0;
    p.vy = 0;
  }

  if (touchingSpikes(g) || p.y > H) {
    die(g);
    return;
  }

  // Out the right edge: the next room slides in, and after the last one the first comes round again
  if (p.x + PW / 2 >= W) {
    const to = (g.room + 1) % g.rooms.length;
    const loop = to === 0;
    g.slide = { from: g.room, to, t: 0, loop };
    if (loop) g.flash = 0.5;
    p.x = 0;
    p.rx = 0;
  }
}
