"use client";

import { useEffect, useRef, useState } from "react";
import { markFound } from "@/components/easter-egg/found";
import { useRouter } from "next/navigation";
import { navigate } from "@/components/transition/page-transition";

/**
 * Easter egg: the 404's failed `cd` is a shell you can type into. `help` lists the honest
 * commands; `sudo hire sandesh`, `rm -rf /`, `cat secrets.txt`, `coffee`, `git blame`,
 * `ping sandesh`, `sl` (a train rolls across) and `matrix` are for finding.
 */

type Line = { kind: "in" | "out" | "err" | "ok"; text: string };

const DIRS: Record<string, string> = {
  projects: "/projects",
  about: "/about",
  contact: "/contact",
  testimonials: "/testimonials",
};
const HOME = ["~", "/", "..", "~/", "../"];
const FILES = ["secrets.txt"];
const COMMANDS = [
  "help",
  "ls",
  "cd",
  "cat",
  "pwd",
  "whoami",
  "echo",
  "date",
  "clear",
  "sudo",
  "exit",
];

const HELP = [
  "commands: help, ls, cd <dir>, cat <file>, pwd, whoami, echo, date, clear, exit",
  "…and a few I'm not telling you about.",
].join("\n");

const prompt = (
  <>
    <span className="text-signal">guest@sandesh</span>
    <span className="text-mutedText">:~$</span>
  </>
);

const istNow = () =>
  new Date().toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }) + " IST (Nagpur)";

export default function NotFoundTerminal({ pathname }: { pathname: string }) {
  const router = useRouter();
  const [lines, setLines] = useState<Line[]>([
    { kind: "in", text: `cd ${pathname}` },
    { kind: "err", text: `bash: cd: ${pathname}: No such file or directory` },
  ]);
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [overlay, setOverlay] = useState<"sl" | "matrix" | null>(null);
  const past = useRef<string[]>([]);
  const cursor = useRef(0);
  const input = useRef<HTMLInputElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  // A mouse means a keyboard is likely at hand: start with the caret in the shell. Phones don't
  // get their keyboard popped open uninvited.
  useEffect(() => {
    if (window.matchMedia("(pointer: fine)").matches)
      input.current?.focus({ preventScroll: true });
    const t = timers.current;
    return () => t.forEach(clearTimeout);
  }, []);

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight });
  }, [lines]);

  // The input is disabled while a command plays out; hand the caret back when it's done
  useEffect(() => {
    if (!busy && window.matchMedia("(pointer: fine)").matches)
      input.current?.focus({ preventScroll: true });
  }, [busy]);

  const later = (ms: number, fn: () => void) =>
    timers.current.push(setTimeout(fn, ms));
  const go = (href: string, ms = 500) => {
    setBusy(true);
    later(ms, () => navigate(href, router));
  };

  const shake = () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    document.getElementById("content")?.animate(
      [0, -14, 12, -10, 8, -5, 3, 0].map((x, i) => ({
        transform: `translate(${x}px, ${i % 2 ? 3 : -3}px)`,
      })),
      { duration: 520, easing: "ease-out" },
    );
  };

  // For commands that play out over time: add a line, rewrite the last one, hold the prompt meanwhile
  const append = (line: Line) => setLines((l) => [...l, line]);
  const rewrite = (line: Line) => setLines((l) => [...l.slice(0, -1), line]);
  const hold = (ms: number) => {
    setBusy(true);
    later(ms, () => setBusy(false));
  };
  const reduced = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /** Runs one command and returns what it prints first (some print more as they go). */
  const run = (raw: string): Line[] => {
    const cmd = raw.trim();
    const [name = "", ...rest] = cmd.split(/\s+/);
    const arg = rest.join(" ");
    const out = (text: string): Line => ({ kind: "out", text });
    const err = (text: string): Line => ({ kind: "err", text });

    if (!cmd) return [];
    if (
      /^sudo\s+hire(\s+(sandesh|him|me|lawhale|sandesh\s+lawhale))?$/i.test(cmd)
    ) {
      go("/contact", 1600);
      return [
        out("[sudo] password for guest: ********"),
        { kind: "ok", text: "permission granted 👀" },
        out("opening /contact …"),
      ];
    }
    if (/^rm\s+-\S*[rf]/.test(cmd)) {
      shake();
      return [
        err("rm: nice try 😏"),
        out("(the site is fine. you, however, have been noticed.)"),
      ];
    }

    switch (name.toLowerCase()) {
      case "help":
      case "man":
        return [out(HELP)];
      case "ls":
        return [
          out([...Object.keys(DIRS).map((d) => `${d}/`), ...FILES].join("   ")),
        ];
      case "cd": {
        const dir = arg.replace(/^~\//, "").replace(/\/$/, "").toLowerCase();
        if (!arg || HOME.includes(arg)) {
          go("/");
          return [out("going home …")];
        }
        if (DIRS[dir]) {
          go(DIRS[dir]);
          return [out(`opening ${DIRS[dir]} …`)];
        }
        if (FILES.includes(dir))
          return [err(`bash: cd: ${arg}: Not a directory`)];
        return [err(`bash: cd: ${arg}: No such file or directory`)];
      }
      case "cat":
        if (!arg) return [err("cat: missing file operand. try `ls`")];
        if (arg === "secrets.txt")
          return [
            out(
              "the only secret: most of this site was written on the night shift, after the 9-to-5. ☕🌙",
            ),
          ];
        if (DIRS[arg.replace(/\/$/, "")])
          return [err(`cat: ${arg}: Is a directory`)];
        return [err(`cat: ${arg}: No such file or directory`)];
      case "pwd":
        return [out("/home/guest")];
      case "whoami":
        return [
          out("guest"),
          out(
            "(if you meant me: Sandesh Lawhale, full-stack developer in Nagpur. web apps by day, side projects on the night shift. `cd about` for more)",
          ),
        ];
      case "echo":
        return [out(arg)];
      case "date":
        return [out(istNow())];
      case "sudo":
        return [
          err(
            "guest is not in the sudoers file. This incident will be reported. 🚨",
          ),
          out("(guests may sudo exactly one thing: hire)"),
        ];
      case "hire":
        return [err("hire: permission denied (try sudo)")];
      case "rm":
        return [err("rm: permission denied")];
      case "vim":
      case "vi":
      case "nano":
      case "emacs":
        return [
          out(
            "you don't want to get stuck in an editor on a 404 page. trust me.",
          ),
        ];
      case "exit":
      case "logout":
        go("/", 700);
        return [out("logout"), out("(back to the home page)")];
      case "coffee": {
        const steps = 10;
        const step = 160;
        const bar = (i: number) =>
          `brewing [${"#".repeat(i)}${".".repeat(steps - i)}] ${i * 10}%`;
        hold(steps * step + 900);
        for (let i = 1; i <= steps; i++)
          later(i * step, () => rewrite(out(bar(i))));
        later(steps * step + 400, () => append(err("error 418: I'm a teapot")));
        later(steps * step + 900, () =>
          append({
            kind: "ok",
            text: "kidding. ☕ here's your coffee. it's what most of this site runs on.",
          }),
        );
        return [out(bar(0))];
      }
      case "git":
        if (rest[0]?.toLowerCase() !== "blame")
          return [
            err(
              rest[0]
                ? `git: '${rest[0]}' isn't much use on a 404. try \`git blame\``
                : "usage: git blame",
            ),
          ];
        return [
          out("3f9c2a1 (sandesh   02:47 am)  // TODO: sleep"),
          out("b81e0d4 (sandesh   03:12 am)  coffee = refill(coffee)"),
          out("5ad7e19 (sandesh   03:58 am)  // works on my machine"),
          out("c0ffee0 (sandesh   04:20 am)  git push --force  # it's fine"),
          {
            kind: "ok",
            text: `0000000 (guest    just now)  cd ${pathname}   <- this one's on you`,
          },
        ];
      case "ping": {
        if (!arg) return [err("usage: ping sandesh")];
        if (!/^(sandesh|sandesh\.?lawhale|lawhale|him)$/i.test(arg))
          return [
            err(
              `ping: ${arg}: Name or service not known. try \`ping sandesh\``,
            ),
          ];
        // Whether I answer depends on the time in Nagpur
        const h =
          new Date().getUTCHours() + new Date().getUTCMinutes() / 60 + 5.5;
        const hour = h % 24;
        const awake = hour >= NIGHT_START || hour < NIGHT_END;
        const atWork = hour >= 9 && hour < 17;
        const replies: Line[] = awake
          ? [24, 31, 19].map((ms, i) =>
              out(
                `64 bytes from sandesh.nagpur: icmp_seq=${i} ttl=64 time=${ms} ms`,
              ),
            )
          : [0, 1, 2].map((i) => err(`Request timeout for icmp_seq ${i}`));
        const after: Line[] = [
          out("--- sandesh ping statistics ---"),
          out(
            awake
              ? "3 packets transmitted, 3 received, 0% packet loss"
              : "3 packets transmitted, 0 received, 100% packet loss",
          ),
          {
            kind: "ok",
            text: awake
              ? "he's up and building. say hi: cd contact"
              : atWork
                ? "he's at his 9-to-5. back online after 8 pm IST, or leave a message: cd contact"
                : "no answer, probably asleep. leave a message: cd contact",
          },
        ];
        const all = [...replies, ...after];
        hold(all.length * 650 + 100);
        all.forEach((l, i) => later((i + 1) * 650, () => append(l)));
        return [out("PING sandesh (nagpur.in): 56 data bytes")];
      }
      case "sl":
        if (reduced())
          return [out("choo choo 🚂"), out("(you typed sl. you meant ls.)")];
        setOverlay("sl");
        hold(TRAIN_MS + 200);
        later(TRAIN_MS + 100, () =>
          append(out("(you typed sl. you meant ls.)")),
        );
        return [out("choo choo 🚂")];
      case "matrix":
        if (reduced())
          return [{ kind: "ok", text: "there is no 404. only the shell." }];
        setOverlay("matrix");
        hold(MATRIX_MS + 200);
        later(MATRIX_MS + 100, () =>
          append({ kind: "ok", text: "there is no 404. only the shell." }),
        );
        return [out("entering the matrix …")];
      default:
        return [err(`bash: ${name}: command not found. try \`help\``)];
    }
  };

  const submit = () => {
    if (busy) return;
    const cmd = value;
    if (cmd.trim()) past.current.push(cmd);
    if (cmd.trim()) markFound("shell"); // the first command typed counts as finding it
    cursor.current = past.current.length;
    setValue("");
    if (cmd.trim() === "clear") {
      setLines([]);
      return;
    }
    const printed = run(cmd); // outside the state update: some commands start timers
    setLines((l) => [...l, { kind: "in", text: cmd }, ...printed]);
  };

  const complete = () => {
    const [name, ...rest] = value.split(" ");
    if (!rest.length) {
      const hits = COMMANDS.filter((c) => c.startsWith(name));
      if (hits.length === 1) setValue(`${hits[0]} `);
      else if (hits.length > 1)
        setLines((l) => [
          ...l,
          { kind: "in", text: value },
          { kind: "out", text: hits.join("   ") },
        ]);
      return;
    }
    const part = rest.join(" ");
    const pool =
      name === "cat"
        ? FILES
        : name === "cd"
          ? Object.keys(DIRS).map((d) => `${d}/`)
          : [];
    const hits = pool.filter((p) => p.startsWith(part));
    if (hits.length === 1) setValue(`${name} ${hits[0]}`);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      submit();
    } else if (e.key === "Tab" && value) {
      e.preventDefault();
      complete();
    } else if (e.key === "ArrowUp" && past.current.length) {
      e.preventDefault();
      cursor.current = Math.max(0, cursor.current - 1);
      setValue(past.current[cursor.current] ?? "");
    } else if (e.key === "ArrowDown" && past.current.length) {
      e.preventDefault();
      cursor.current = Math.min(past.current.length, cursor.current + 1);
      setValue(past.current[cursor.current] ?? "");
    } else if (e.key === "l" && e.ctrlKey) {
      e.preventDefault();
      setLines([]);
    }
  };

  return (
    <div className="relative h-full w-full">
      <div
        ref={scroller}
        onClick={() => {
          if (!window.getSelection()?.toString())
            input.current?.focus({ preventScroll: true });
        }}
        className="h-full w-full cursor-text overflow-y-auto overscroll-contain rounded-xl border border-line bg-surface p-5 font-mono text-[clamp(13px,1.2vw,15px)] leading-relaxed"
      >
        <div aria-live="polite" aria-relevant="additions">
          {lines.map((l, i) =>
            l.kind === "in" ? (
              <p
                key={i}
                className="whitespace-pre-wrap [overflow-wrap:anywhere]"
              >
                {prompt} {l.text}
              </p>
            ) : (
              <p
                key={i}
                className={`whitespace-pre-wrap [overflow-wrap:anywhere] ${
                  l.kind === "ok"
                    ? "text-signal"
                    : l.kind === "err"
                      ? "text-mutedText"
                      : "text-ink/80"
                }`}
              >
                {l.text}
              </p>
            ),
          )}
        </div>
        <label className="flex items-baseline gap-[1ch]">
          <span className="shrink-0">{prompt}</span>
          <input
            ref={input}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={onKeyDown}
            disabled={busy}
            aria-label="Shell command. Type help for the list."
            placeholder={lines.length <= 2 ? 'type "help"' : ""}
            autoCapitalize="off"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="go"
            // 16px on phones so iOS doesn't zoom in on focus
            className="min-w-0 flex-1 bg-transparent caret-signal max-md:text-base outline-none placeholder:text-mutedText/50 disabled:opacity-60"
          />
        </label>
      </div>
      {overlay && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-xl"
        >
          {overlay === "sl" ? (
            <Train onDone={() => setOverlay(null)} />
          ) : (
            <Matrix onDone={() => setOverlay(null)} />
          )}
        </div>
      )}
    </div>
  );
}

const TRAIN_MS = 3600;
// My night shift in IST hours, as on the home page skyline: 8 pm until 1 am
const NIGHT_START = 20;
const NIGHT_END = 1;
const MATRIX_MS = 4200;

// A little steam train, drawn for this shell
const TRAIN = String.raw`      (@@)  (  )  (@)  ( )   @@
   (   )
     ____        __________________
    |[]  |______|  ______  ______  |
    |  __       || |    |  |    |  |_____
    | |  |      || |____|  |____|  |  [] |
   _|_|__|______||_________________|_____|_
    \_O_/  \_O_/     \_O_/    \_O_/  \_O_/`;

/** `sl`: the train crosses the terminal from right to left, then it's gone. */
function Train({ onDone }: { onDone: () => void }) {
  const ref = useRef<HTMLPreElement>(null);
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  }, [onDone]);
  useEffect(() => {
    const el = ref.current;
    const box = el?.parentElement;
    if (!el || !box) return;
    const a = el.animate(
      [
        { transform: `translateX(${box.clientWidth}px)` },
        { transform: `translateX(${-el.offsetWidth}px)` },
      ],
      { duration: TRAIN_MS, easing: "linear" },
    );
    a.onfinish = () => done.current();
    return () => a.cancel();
  }, []);
  return (
    <pre
      ref={ref}
      className="absolute bottom-6 left-0 font-mono text-[clamp(10px,1vw,13px)] leading-tight text-signal"
      style={{ transform: "translateX(100vw)" }}
    >
      {TRAIN}
    </pre>
  );
}

/** `matrix`: characters rain down over the terminal in the accent colour, then it clears. */
function Matrix({ onDone }: { onDone: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  }, [onDone]);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const dpr = window.devicePixelRatio || 1;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.scale(dpr, dpr);
    const css = getComputedStyle(canvas);
    const signal = css.getPropertyValue("--signal").trim() || "#ff8a2b";
    const surface = css.getPropertyValue("--surface").trim() || "#16171b";
    const size = 14;
    const drops = Array.from(
      { length: Math.ceil(w / size) },
      () => -Math.random() * 30,
    );
    const glyphs = "アイウエオカキクケコサシスセソ0123456789<>/{}=;404";
    const start = performance.now();
    let last = 0;
    let raf = 0;
    const frame = (now: number) => {
      const t = now - start;
      if (t >= MATRIX_MS) {
        done.current();
        return;
      }
      if (now - last > 50) {
        last = now;
        // A translucent wash leaves trails; in the last half second it covers everything, to clear
        ctx.globalAlpha = t > MATRIX_MS - 500 ? 0.35 : 0.12;
        ctx.fillStyle = surface;
        ctx.fillRect(0, 0, w, h);
        ctx.globalAlpha = 1;
        ctx.font = `${size}px ui-monospace, monospace`;
        drops.forEach((y, i) => {
          ctx.fillStyle = Math.random() < 0.08 ? "#fff" : signal;
          ctx.fillText(
            glyphs[Math.floor(Math.random() * glyphs.length)],
            i * size,
            y * size,
          );
          drops[i] = y * size > h && Math.random() > 0.96 ? 0 : y + 1;
        });
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);
  return <canvas ref={ref} className="h-full w-full" />;
}
