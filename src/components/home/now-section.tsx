"use client";

import { Moon, Sun } from "lucide-react";
import Fadeup from "@/components/ui/fadeup";
import { useShift } from "@/components/theme/use-shift";
import { cn } from "@/lib/utils";

type Props = {
  /** Current job from the CMS, e.g. { role: "Linux Administrator", company: "Tata Consultancy Services" } */
  dayJob: { role: string; company: string } | null;
};

/**
 * The site's signature: two sentences, one per "shift". The active theme's
 * sentence is bright, the other recedes. The button flips the theme.
 */
export default function NowSection({ dayJob }: Props) {
  const { shift, toggle } = useShift();

  const day = dayJob ? (
    <>
      By day I&apos;m a {dayJob.role} at <em className="not-italic text-signal">{dayJob.company}</em>.
    </>
  ) : (
    <>By day I build and ship full-stack web apps.</>
  );
  const night = <>By night I build AI products with LangChain, Gemini and n8n.</>;

  const line = (active: boolean) =>
    cn("transition-[color,opacity] duration-700", active ? "text-ink" : "text-mutedText opacity-60");

  return (
    <section aria-label="What I do now" className="px-gutter grid w-full gap-6 py-[clamp(96px,16vw,200px)] md:grid-cols-[1fr_7fr]">
      <Fadeup>
        <span className="label-mono text-mutedText">(Now)</span>
      </Fadeup>
      <div>
        <Fadeup delay={0.05}>
          <p
            className="font-display text-[clamp(30px,4.6vw,72px)] font-medium leading-[1.04] tracking-[-0.03em] text-balance"
            style={{ fontVariationSettings: '"wdth" 90, "opsz" 72' }}
          >
            <span className={line(shift === "day")}>{day}</span>{" "}
            <span className={line(shift === "night")}>{night}</span>
          </p>
        </Fadeup>
        <Fadeup delay={0.15}>
          <button
            type="button"
            onClick={(e) => toggle({ x: e.clientX, y: e.clientY })}
            aria-pressed={shift === "day"}
            className="mt-10 inline-flex min-h-12 items-center gap-3 rounded-full border border-line py-1.5 pl-1.5 pr-5 transition-colors hover:border-ink cursor-pointer"
          >
            <span className="grid size-9 place-items-center rounded-full bg-ink text-bg" aria-hidden>
              {shift === "night" ? <Moon className="size-4" /> : <Sun className="size-4" />}
            </span>
            <span className="label-mono">{shift === "night" ? "Switch to day shift" : "Switch to night shift"}</span>
          </button>
        </Fadeup>
      </div>
    </section>
  );
}
