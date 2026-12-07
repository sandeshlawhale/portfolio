"use client";

import { useEffect, useRef, useState } from "react";
import type { LeetCodeStats } from "@/app/api/leetcode/route";
import { LAB_LINK, LAB_TITLE } from "./lab-card";

const PROFILE = "https://leetcode.com/u/sandeshlawhale/";
const VIEWS = [
  { id: "stats", label: "Stats" },
  { id: "solve", label: "Last solve" },
] as const;
type View = (typeof VIEWS)[number]["id"];

const DIFFICULTY: Record<string, string> = {
  Easy: "text-[#1f9d55] day:text-[#14743d]",
  Medium: "text-[#c98a00] day:text-[#8a5d00]",
  Hard: "text-[#e5484d] day:text-[#b42318]",
};

const shortDate = (unixSeconds: number) =>
  new Date(unixSeconds * 1000).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });

const ago = (unixSeconds: number) => {
  const days = Math.floor((Date.now() / 1000 - unixSeconds) / 86_400);
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 30) return `${days} days ago`;
  return `on ${shortDate(unixSeconds)}`;
};

// Written out in full so Tailwind finds them
const RISE_IN = "animate-[lab-rise-in_700ms_cubic-bezier(0.16,1,0.3,1)_both]";
const RISE_OUT = "animate-[lab-rise-out_700ms_cubic-bezier(0.16,1,0.3,1)_both]";

/**
 * Both versions of a slot share one grid cell (so the card never changes height) inside a clipping
 * box. On a switch the new one rises in from below while the old one leaves through the top.
 * Before the first switch nothing animates: the hidden one simply waits, invisible.
 */
const slide = (shown: boolean, switched: boolean) =>
  `col-start-1 row-start-1 ${
    shown ? (switched ? RISE_IN : "") : `pointer-events-none ${switched ? RISE_OUT : "opacity-0"}`
  }`;

/**
 * Lab card: live LeetCode numbers, with a toggle between the stats (problems solved, streak)
 * and the last solved problem. Only the title links out: to the profile, or to that problem.
 */
export default function LabLeetCode() {
  const [stats, setStats] = useState<LeetCodeStats | null>(null);
  const [failed, setFailed] = useState(false);
  const [near, setNear] = useState(false);
  const [view, setView] = useState<View>("stats");
  const [switched, setSwitched] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Ask for the numbers only once the card is close to the screen
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "400px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!near) return;
    let cancelled = false;
    fetch("/api/leetcode")
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((s: LeetCodeStats) => !cancelled && setStats(s))
      .catch(() => !cancelled && setFailed(true));
    return () => {
      cancelled = true;
    };
  }, [near]);

  const choose = (next: View) => {
    if (next === view) return;
    setSwitched(true);
    setView(next);
  };

  const latest = stats?.latest ?? null;
  // No streak running right now: show the year's best instead of a zero
  const onStreak = (stats?.streak ?? 0) > 0;
  const numbers: [string, string][] = [
    [stats ? stats.solved.toLocaleString("en-IN") : "—", "Solved"],
    [stats ? String(onStreak ? stats.streak : stats.bestStreak) : "—", onStreak ? "Day streak" : "Best streak"],
  ];

  const notes: Record<View, string> = {
    stats: stats?.lastActive
      ? `Live from my profile. Last active ${ago(stats.lastActive)}.`
      : failed
        ? "Problems I solve on the side, to keep my fundamentals sharp."
        : "Live from my LeetCode profile.",
    solve: latest
      ? `Solved ${ago(latest.timestamp)}. Open it on LeetCode.`
      : "My latest solve shows up here once LeetCode shares it.",
  };

  const toSolve = view === "solve" && latest;
  const href = toSolve ? `https://leetcode.com/problems/${latest.slug}/` : (stats?.profile ?? PROFILE);

  return (
    <div ref={ref} className="lab-card" aria-busy={!stats && !failed}>
      <div className="grid overflow-hidden">
        {/* Stats */}
        <dl className={`flex gap-7 ${slide(view === "stats", switched)}`} aria-hidden={view !== "stats"}>
          {numbers.map(([value, label]) => (
            <div key={label} className="flex flex-col-reverse">
              <dt className="label-mono mt-2 text-mutedText">{label}</dt>
              <dd
                className={`font-display text-5xl font-bold leading-none tracking-[-0.03em] tabular-nums transition-opacity duration-500 ${
                  stats ? "opacity-100" : "opacity-40"
                }`}
              >
                {value}
              </dd>
            </div>
          ))}
        </dl>

        {/* Last solve */}
        <div className={slide(view === "solve", switched)} aria-hidden={view !== "solve"}>
          {latest ? (
            <>
              <p className="label-mono flex flex-wrap items-center gap-x-2.5 gap-y-1 text-mutedText">
                {latest.id && <span>#{latest.id}</span>}
                {latest.difficulty && <span className={DIFFICULTY[latest.difficulty]}>{latest.difficulty}</span>}
              </p>
              <p
                className="mt-2 line-clamp-2 font-display text-[clamp(22px,2vw,28px)] font-semibold leading-[1.1] tracking-[-0.02em]"
                style={{ fontVariationSettings: '"wdth" 90' }}
              >
                {latest.title}
              </p>
              {latest.topics.length > 0 && (
                <p className="label-mono mt-2 truncate text-mutedText">{latest.topics.join(" · ")}</p>
              )}
            </>
          ) : (
            <div className="flex flex-col-reverse">
              <span className="label-mono mt-2 text-mutedText">Last active</span>
              <span className="font-display text-5xl font-bold leading-none tracking-[-0.03em]">
                {stats?.lastActive ? shortDate(stats.lastActive) : "—"}
              </span>
            </div>
          )}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between gap-3">
          <h3 className={LAB_TITLE}>
            <a href={href} target="_blank" rel="noopener noreferrer" className={LAB_LINK}>
              LeetCode ↗
              <span className="sr-only">
                {toSolve ? `: ${latest.title}` : ": my profile"} (opens in a new tab)
              </span>
            </a>
          </h3>

          {/* View toggle: a sliding thumb behind two labels */}
          <div role="group" aria-label="LeetCode card view" className="relative grid shrink-0 grid-cols-2 rounded-full bg-bg p-1">
            <span
              aria-hidden
              className={`absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-full bg-signal transition-transform duration-500 ease-out-expo ${
                view === "solve" ? "translate-x-full" : "translate-x-0"
              }`}
            />
            {VIEWS.map((v) => (
              <button
                key={v.id}
                type="button"
                aria-pressed={view === v.id}
                onClick={() => choose(v.id)}
                className={`label-mono relative cursor-pointer whitespace-nowrap rounded-full px-2.5 py-1.5 text-center text-[10.5px] transition-colors duration-300 ${
                  view === v.id ? "text-on-signal" : "text-mutedText hover:text-ink"
                }`}
              >
                {v.label}
              </button>
            ))}
          </div>
        </div>

        {/* The line under the title swaps the same way as the content above */}
        <div className="mt-1.5 grid overflow-hidden">
          {VIEWS.map((v) => (
            <p
              key={v.id}
              className={`text-[15px] leading-relaxed text-mutedText ${slide(view === v.id, switched)}`}
              aria-hidden={view !== v.id}
            >
              {notes[v.id]}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}
