"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { fetchLeetCodeData, LeetCodeProblem, LeetCodeSubmission } from "@/utils/api/leetcode";

const USERNAME = "sandeshlawhale";
const CACHE_KEY = "leetcode_data";
const CACHE_MS = 1000 * 60 * 60; // 1 hour

type State = { submission: LeetCodeSubmission; problem: LeetCodeProblem } | null;

const isToday = (unixSeconds: string) => {
  const d = new Date(parseInt(unixSeconds) * 1000);
  return d.toDateString() === new Date().toDateString();
};

const DIFFICULTY: Record<string, string> = {
  Easy: "text-[#1f9d55] day:text-[#14743d]",
  Medium: "text-[#c98a00] day:text-[#8a5d00]",
  Hard: "text-[#e5484d] day:text-[#b42318]",
};

/** Lab card: the latest accepted LeetCode solution (cached for an hour in localStorage). */
export default function LabLeetCode() {
  const [data, setData] = useState<State>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [near, setNear] = useState(false);
  const ref = useRef<HTMLAnchorElement>(null);

  // Wait until the card is close to the screen before calling the (rate-limited) API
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
    try {
      const cached = JSON.parse(localStorage.getItem(CACHE_KEY) || "null");
      if (cached?.submission && cached?.problem) {
        setData({ submission: cached.submission, problem: cached.problem });
        setStatus("ready");
        if (Date.now() - cached.timestamp < CACHE_MS) return;
      }
    } catch {}

    fetchLeetCodeData(USERNAME)
      .then((res) => {
        if (cancelled) return;
        // The API returns null when it is rate limited or down: keep any cached solve, else show the fallback
        if (!res) return setStatus((st) => (st === "ready" ? st : "error"));
        setData({ submission: res.submission, problem: res.problem });
        setStatus("ready");
        localStorage.setItem(CACHE_KEY, JSON.stringify({ ...res, timestamp: Date.now() }));
      })
      .catch(() => !cancelled && setStatus((s) => (s === "ready" ? s : "error")));
    return () => {
      cancelled = true;
    };
  }, [near]);

  const href = data
    ? `https://leetcode.com/problems/${data.submission.titleSlug}/`
    : `https://leetcode.com/u/${USERNAME}/`;
  const solvedToday = data ? isToday(data.submission.timestamp) : false;

  return (
    <a ref={ref} href={href} target="_blank" rel="noopener noreferrer" className="lab-card group/card">
      <div className="label-mono flex items-center justify-between text-mutedText">
        <span>Latest LeetCode solve</span>
        <ArrowUpRight className="size-4 transition-transform duration-300 group-hover/card:-translate-y-0.5 group-hover/card:translate-x-0.5" aria-hidden />
      </div>

      {status === "loading" && (
        <div className="flex flex-col gap-3" aria-hidden>
          <span className="h-7 w-4/5 animate-pulse rounded bg-surface-2" />
          <span className="h-4 w-2/5 animate-pulse rounded bg-surface-2" />
        </div>
      )}

      {status === "error" && !data && (
        <p className="font-display text-[clamp(22px,2vw,28px)] font-semibold leading-tight tracking-[-0.02em]">
          Solving problems on LeetCode
        </p>
      )}

      {data && (
        <div className="flex flex-col gap-3">
          <p
            className="font-display text-[clamp(22px,2vw,30px)] font-semibold leading-tight tracking-[-0.02em] text-balance"
            style={{ fontVariationSettings: '"wdth" 90' }}
          >
            {data.submission.title}
          </p>
          <p className="label-mono flex flex-wrap items-center gap-x-3 gap-y-1 text-mutedText">
            <span className={DIFFICULTY[data.problem.difficulty] || ""}>{data.problem.difficulty}</span>
            {data.problem.topicTags?.slice(0, 2).map((t) => (
              <span key={t.slug}>{t.name}</span>
            ))}
            <span className="inline-flex items-center gap-2">
              {solvedToday && <span className="live-dot" aria-hidden />}
              {solvedToday ? "Solved today" : "Solved recently"}
            </span>
          </p>
        </div>
      )}
      <span className="sr-only">(opens LeetCode in a new tab)</span>
    </a>
  );
}
