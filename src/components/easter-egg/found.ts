"use client";

import { useSyncExternalStore } from "react";
import { toast } from "sonner";

/**
 * Which easter eggs this visitor has found. Kept in localStorage on their own device: no cookie,
 * nothing sent to a server, nothing that identifies anyone. Private windows and cleared site data
 * start again at zero. Each easter egg calls markFound() when it fires; the Lab card reads useFound().
 */

export type EggId = "among-us" | "shell" | "konami" | "power-cut";

// Hints run from vague to obvious
export const EGGS: { id: EggId; name: string; hints: string[] }[] = [
  {
    id: "among-us",
    name: "Among Us",
    hints: [
      "Someone on the home page has been acting a little sus.",
      "My photo doesn't mind being poked. Keep at it.",
      'Click my portrait six times, or type "among us" in the Ctrl K menu.',
    ],
  },
  {
    id: "shell",
    name: "404 shell",
    hints: [
      "Not every page here exists. The missing ones still have something to say.",
      "Get lost on purpose. Make up an address and see where you land.",
      "Open any made-up page, like /nope, and type help.",
    ],
  },
  {
    id: "konami",
    name: "Konami code",
    hints: [
      "Old games had a cheat everyone knew by heart.",
      "Up, up, and keep going. Your fingers might remember the rest.",
      "Type ↑ ↑ ↓ ↓ ← → ← → B A anywhere on the site.",
    ],
  },
  {
    id: "power-cut",
    name: "Power cut",
    hints: [
      "The lights here can only take so much.",
      "Someone keeps playing with the day and night switch. Go faster.",
      "Flip the theme toggle about ten times, quickly. Then find the fuse box in the dark.",
    ],
  },
];

const KEY = "sl:eggs-found";
const EVENT = "sl:egg-found";

function read(): string {
  try {
    return localStorage.getItem(KEY) ?? "[]";
  } catch {
    return "[]"; // storage blocked: the count just won't stick
  }
}

const parse = (raw: string): EggId[] => {
  try {
    const ids = JSON.parse(raw);
    return Array.isArray(ids)
      ? ids.filter((id): id is EggId => EGGS.some((e) => e.id === id))
      : [];
  } catch {
    return [];
  }
};

/** Records a find (once per egg) and celebrates it with a toast. True if this was a new find. */
export function markFound(id: EggId): boolean {
  const found = parse(read());
  if (found.includes(id)) return false;
  found.push(id);
  try {
    localStorage.setItem(KEY, JSON.stringify(found));
  } catch {}
  window.dispatchEvent(new Event(EVENT));
  const egg = EGGS.find((e) => e.id === id)!;
  toast(`Easter egg found · ${found.length}/${EGGS.length}`, {
    description:
      found.length === EGGS.length
        ? `${egg.name}. That's all of them. Nicely done.`
        : egg.name,
  });
  return true;
}

const subscribe = (cb: () => void) => {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb); // finds made in another tab
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
};

/** The eggs found so far, or null on the server and before hydration (the count isn't known yet). */
export function useFound(): EggId[] | null {
  const raw = useSyncExternalStore(subscribe, read, () => null);
  return raw === null ? null : parse(raw);
}
