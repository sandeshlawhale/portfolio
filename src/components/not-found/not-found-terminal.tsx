"use client";

import { useEffect, useRef, useState } from "react";
import { markFound } from "@/components/easter-egg/found";
import { useRouter } from "next/navigation";
import { navigate } from "@/components/transition/page-transition";

/**
 * Easter egg: the 404's failed `cd` is a shell you can type into. `help` lists the honest
 * commands; `sudo hire sandesh`, `rm -rf /`, `cat secrets.txt` and a few others are for finding.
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
const COMMANDS = ["help", "ls", "cd", "cat", "pwd", "whoami", "echo", "date", "clear", "sudo", "exit"];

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
  const past = useRef<string[]>([]);
  const cursor = useRef(0);
  const input = useRef<HTMLInputElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  // A mouse means a keyboard is likely at hand: start with the caret in the shell. Phones don't
  // get their keyboard popped open uninvited.
  useEffect(() => {
    if (window.matchMedia("(pointer: fine)").matches) input.current?.focus({ preventScroll: true });
    const t = timers.current;
    return () => t.forEach(clearTimeout);
  }, []);

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight });
  }, [lines]);

  const later = (ms: number, fn: () => void) => timers.current.push(setTimeout(fn, ms));
  const go = (href: string, ms = 500) => {
    setBusy(true);
    later(ms, () => navigate(href, router));
  };

  const shake = () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    document.getElementById("content")?.animate(
      [0, -14, 12, -10, 8, -5, 3, 0].map((x, i) => ({ transform: `translate(${x}px, ${i % 2 ? 3 : -3}px)` })),
      { duration: 520, easing: "ease-out" }
    );
  };

  /** Runs one command and returns what it prints. */
  const run = (raw: string): Line[] => {
    const cmd = raw.trim();
    const [name = "", ...rest] = cmd.split(/\s+/);
    const arg = rest.join(" ");
    const out = (text: string): Line => ({ kind: "out", text });
    const err = (text: string): Line => ({ kind: "err", text });

    if (!cmd) return [];
    if (/^sudo\s+hire(\s+(sandesh|him|me|lawhale|sandesh\s+lawhale))?$/i.test(cmd)) {
      go("/contact", 1600);
      return [out("[sudo] password for guest: ********"), { kind: "ok", text: "permission granted 👀" }, out("opening /contact …")];
    }
    if (/^rm\s+-\S*[rf]\S*\s/.test(cmd)) {
      shake();
      return [err("rm: nice try 😏"), out("(the site is fine. you, however, have been noticed.)")];
    }

    switch (name.toLowerCase()) {
      case "help":
      case "man":
        return [out(HELP)];
      case "ls":
        return [out([...Object.keys(DIRS).map((d) => `${d}/`), ...FILES].join("   "))];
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
        if (FILES.includes(dir)) return [err(`bash: cd: ${arg}: Not a directory`)];
        return [err(`bash: cd: ${arg}: No such file or directory`)];
      }
      case "cat":
        if (!arg) return [err("cat: missing file operand. try `ls`")];
        if (arg === "secrets.txt")
          return [out("the only secret: most of this site was written on the night shift, after the 9-to-5. ☕🌙")];
        if (DIRS[arg.replace(/\/$/, "")]) return [err(`cat: ${arg}: Is a directory`)];
        return [err(`cat: ${arg}: No such file or directory`)];
      case "pwd":
        return [out("/home/guest")];
      case "whoami":
        return [
          out("guest"),
          out("(if you meant me: Sandesh Lawhale, full-stack developer in Nagpur. web apps by day, side projects on the night shift. `cd about` for more)"),
        ];
      case "echo":
        return [out(arg)];
      case "date":
        return [out(istNow())];
      case "sudo":
        return [err("guest is not in the sudoers file. This incident will be reported. 🚨"), out("(guests may sudo exactly one thing: hire)")];
      case "hire":
        return [err("hire: permission denied (try sudo)")];
      case "rm":
        return [err("rm: permission denied")];
      case "vim":
      case "vi":
      case "nano":
      case "emacs":
        return [out("you don't want to get stuck in an editor on a 404 page. trust me.")];
      case "exit":
      case "logout":
        go("/", 700);
        return [out("logout"), out("(back to the home page)")];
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
    setLines((l) => [...l, { kind: "in", text: cmd }, ...run(cmd)]);
  };

  const complete = () => {
    const [name, ...rest] = value.split(" ");
    if (!rest.length) {
      const hits = COMMANDS.filter((c) => c.startsWith(name));
      if (hits.length === 1) setValue(`${hits[0]} `);
      else if (hits.length > 1) setLines((l) => [...l, { kind: "in", text: value }, { kind: "out", text: hits.join("   ") }]);
      return;
    }
    const part = rest.join(" ");
    const pool = name === "cat" ? FILES : name === "cd" ? Object.keys(DIRS).map((d) => `${d}/`) : [];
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
    <div
      ref={scroller}
      onClick={() => {
        if (!window.getSelection()?.toString()) input.current?.focus({ preventScroll: true });
      }}
      className="h-full w-full cursor-text overflow-y-auto overscroll-contain rounded-xl border border-line bg-surface p-5 font-mono text-[clamp(13px,1.2vw,15px)] leading-relaxed"
    >
      <div aria-live="polite" aria-relevant="additions">
        {lines.map((l, i) =>
          l.kind === "in" ? (
            <p key={i} className="whitespace-pre-wrap [overflow-wrap:anywhere]">
              {prompt} {l.text}
            </p>
          ) : (
            <p
              key={i}
              className={`whitespace-pre-wrap [overflow-wrap:anywhere] ${
                l.kind === "ok" ? "text-signal" : l.kind === "err" ? "text-mutedText" : "text-ink/80"
              }`}
            >
              {l.text}
            </p>
          )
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
  );
}
