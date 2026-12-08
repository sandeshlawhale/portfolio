import { useEffect, useState } from "react";

/**
 * Which "shift" Sandesh is on right now, from the time in India (IST). The Contact page uses it
 * to say when a reply is likely. Night matches the skyline's night shift: 20:00 until 01:00.
 */
export type WorkShift = "day" | "off" | "night" | "asleep";

export const SHIFTS: Record<WorkShift, { name: string; lead: string; accent: string; note: string; replyBy: string }> = {
  day: {
    name: "Day shift",
    lead: "At the 9-to-5 right now.",
    accent: "I'll reply this evening.",
    note: "Messages get read on the night shift.",
    replyBy: "this evening",
  },
  off: {
    name: "Between shifts",
    lead: "Off the clock,",
    accent: "but checking messages.",
    note: "Usually within 3–5 hours.",
    replyBy: "usually within a few hours",
  },
  night: {
    name: "Night shift",
    lead: "Building after hours, so",
    accent: "replies come quick.",
    note: "Usually within 3–5 hours.",
    replyBy: "usually within a few hours",
  },
  asleep: {
    name: "Asleep",
    lead: "Lights out.",
    accent: "Yours is the first thing I'll read.",
    note: "Replies after 9 AM IST.",
    replyBy: "first thing in the morning",
  },
};

export function shiftAt(date: Date): WorkShift {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    hour12: false,
    weekday: "short",
  }).formatToParts(date);
  const hour = Number(parts.find((p) => p.type === "hour")?.value) % 24;
  const weekday = parts.find((p) => p.type === "weekday")?.value ?? "";

  if (hour >= 20 || hour < 1) return "night";
  if (hour < 9) return "asleep";
  if (hour < 18 && weekday !== "Sat" && weekday !== "Sun") return "day";
  return "off";
}

/** The current shift, rechecked every minute. Null until mounted, so server and browser HTML match. */
export function useWorkShift() {
  const [shift, setShift] = useState<WorkShift | null>(null);
  useEffect(() => {
    const check = () => setShift(shiftAt(new Date()));
    check();
    const id = setInterval(check, 60_000);
    return () => clearInterval(id);
  }, []);
  return shift;
}
