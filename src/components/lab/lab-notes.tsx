"use client";

import { useEffect, useState } from "react";
import quotes from "@/constants/quotes";
import { LabCopy } from "./lab-card";

const SEEN = "lab-notes-last";

/**
 * The Lab's Notes card: a dark anime line and who said it, picked fresh on every page load.
 * The pick happens in the browser, so a static page still changes on refresh, and it never
 * repeats the line from the visit before. Until then the first quote holds the space, unseen,
 * so the card doesn't jump when the real one fades in.
 */
export default function LabNotes() {
  const [index, setIndex] = useState<number | null>(null);

  useEffect(() => {
    let last = -1;
    try {
      last = Number(sessionStorage.getItem(SEEN) ?? -1);
    } catch {}
    let next = Math.floor(Math.random() * quotes.length);
    if (quotes.length > 1 && next === last) next = (next + 1) % quotes.length;
    try {
      sessionStorage.setItem(SEEN, String(next));
    } catch {}
    setIndex(next);
  }, []);

  const q = quotes[index ?? 0];

  return (
    <div className="lab-card">
      <figure
        className={`transition-opacity duration-700 ease-out motion-reduce:transition-none ${index === null ? "opacity-0" : "opacity-100"}`}
        aria-hidden={index === null}
      >
        <blockquote className="font-display text-[19px] font-medium leading-snug tracking-[-0.01em] text-ink">
          <span aria-hidden className="mr-1 text-signal">
            &ldquo;
          </span>
          {q.quote}
        </blockquote>
        <figcaption className="label-mono mt-3 text-mutedText">
          {q.character} · {q.anime}
        </figcaption>
      </figure>
      <LabCopy title="Notes" text="Lines that stayed with me." />
    </div>
  );
}
