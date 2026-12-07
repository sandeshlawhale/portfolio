"use client";

import { useEffect, useRef, useState } from "react";
import type { LeetCodeStats } from "@/app/api/leetcode/route";
import { LabCopy } from "./lab-card";

const PROFILE = "https://leetcode.com/u/sandeshlawhale/";

const ago = (unixSeconds: number) => {
  const days = Math.floor((Date.now() / 1000 - unixSeconds) / 86_400);
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 30) return `${days} days ago`;
  return `on ${new Date(unixSeconds * 1000).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" })}`;
};

/** Lab card: live LeetCode numbers (problems solved, daily streak) and the latest accepted problem. */
export default function LabLeetCode() {
  const [stats, setStats] = useState<LeetCodeStats | null>(null);
  const [failed, setFailed] = useState(false);
  const [near, setNear] = useState(false);
  const ref = useRef<HTMLAnchorElement>(null);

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

  // No streak running right now: show the year's best instead of a zero
  const onStreak = (stats?.streak ?? 0) > 0;
  const numbers: [string, string][] = [
    [stats ? stats.solved.toLocaleString("en-IN") : "—", "Solved"],
    [stats ? String(onStreak ? stats.streak : stats.bestStreak) : "—", onStreak ? "Day streak" : "Best streak"],
  ];

  const note = stats?.latest
    ? `Last solved ${stats.latest.title}, ${ago(stats.latest.timestamp)}.`
    : stats?.lastActive
      ? `Live from my profile. Last active ${ago(stats.lastActive)}.`
      : failed
      ? "Problems I solve on the side, to keep my fundamentals sharp."
      : "Live from my LeetCode profile.";

  return (
    <a
      ref={ref}
      href={stats?.profile ?? PROFILE}
      target="_blank"
      rel="noopener noreferrer"
      className="lab-card"
      aria-busy={!stats && !failed}
    >
      <dl className="flex gap-7">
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
      <LabCopy title="LeetCode ↗" text={note} />
      <span className="sr-only">(opens LeetCode in a new tab)</span>
    </a>
  );
}
