"use client";

import { useEffect, useState } from "react";

const format = () =>
  new Intl.DateTimeFormat("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Kolkata",
  }).format(new Date());

/** Sandesh's local time (IST) with a live dot. Renders after mount to avoid a server/client mismatch. */
export default function LocalTime({ label }: { label?: string }) {
  const [time, setTime] = useState<string | null>(null);

  useEffect(() => {
    setTime(format());
    const id = setInterval(() => setTime(format()), 15_000);
    return () => clearInterval(id);
  }, []);

  return (
    <span className="inline-flex items-center gap-2">
      <span className="live-dot" aria-hidden />
      {label && <span>{label} ·</span>}
      <time suppressHydrationWarning>{time ?? "--:--"}</time> IST
    </span>
  );
}
