"use client";

import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";
import { useShift } from "./use-shift";

/** Icon button that switches between the night and day shift. */
export default function ThemeToggle({ className }: { className?: string }) {
  const { shift, toggle } = useShift();
  const label = shift === "night" ? "Switch to day shift (light theme)" : "Switch to night shift (dark theme)";

  return (
    <button
      type="button"
      onClick={(e) => toggle({ x: e.clientX, y: e.clientY })}
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex size-11 items-center justify-center rounded-full border border-current/30 transition-colors hover:border-current cursor-pointer",
        className
      )}
    >
      {shift === "night" ? <Moon className="size-4" aria-hidden /> : <Sun className="size-4" aria-hidden />}
    </button>
  );
}
