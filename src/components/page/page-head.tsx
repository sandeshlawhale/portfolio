"use client";

import { motion, useReducedMotion } from "motion/react";
import { useAppContext } from "@/context/AppContext";

const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * The opening of an inner page: a mono line (kicker left, meta right), the page title in huge
 * condensed type whose letters rise into place like the home hero, a hairline rule that draws
 * across, then an optional lead line. Everything waits for the page loader or page transition.
 */
export default function PageHead({
  title,
  id = "page-title",
  kicker,
  meta,
  intro,
  accent,
  count,
}: {
  title: string;
  /** A word of the title to set in the signal colour, e.g. "talk" in "Let's talk". */
  accent?: string;
  id?: string;
  /** Left of the mono line: a label or a back link. */
  kicker?: React.ReactNode;
  /** Right of the mono line, e.g. a count. */
  meta?: React.ReactNode;
  /** Lead line under the rule. */
  intro?: React.ReactNode;
  /** A small raised number after the title, e.g. how many projects an index page lists. */
  count?: number;
}) {
  const { isPageLoading } = useAppContext();
  const reduce = useReducedMotion();
  const show = !isPageLoading || !!reduce;
  const words = title.split(/\s+/);
  // Letter index across words, so the stagger runs through the whole title
  let n = 0;

  const fade = (delay: number, y = 0) => ({
    initial: reduce ? false : { opacity: 0, y },
    animate: show ? { opacity: 1, y: 0 } : undefined,
    transition: { duration: 0.9, ease: EASE, delay },
  });

  return (
    <header className="px-gutter w-full pt-6">
      {(kicker || meta) && (
        <motion.div {...fade(0.1)} className="label-mono flex min-h-11 items-center justify-between gap-4 text-mutedText">
          <span>{kicker}</span>
          {meta && <span>{meta}</span>}
        </motion.div>
      )}

      <h1
        id={id}
        aria-label={title}
        className="font-display-condensed mt-[clamp(32px,6vw,72px)] text-[clamp(56px,11vw,210px)] font-bold uppercase leading-[0.86]"
      >
        {words.map((word, w) => (
          <span
            key={w}
            aria-hidden
            className={`mr-[0.18em] inline-block overflow-hidden pb-[0.05em] align-top last:mr-0 ${
              accent && word.toLowerCase() === accent.toLowerCase() ? "text-signal" : ""
            }`}
          >
            {[...word].map((ch) => {
              const i = n++;
              return (
                <motion.span
                  key={i}
                  className="inline-block"
                  initial={reduce ? false : { y: "105%" }}
                  animate={show ? { y: 0 } : undefined}
                  transition={{ duration: 1.1, ease: EASE, delay: 0.1 + i * 0.035 }}
                >
                  {ch}
                </motion.span>
              );
            })}
          </span>
        ))}
        {count !== undefined && (
          <motion.sup
            aria-hidden
            {...fade(0.5)}
            className="ml-[0.12em] inline-block align-top font-mono text-[clamp(14px,1.6vw,26px)] font-normal tracking-[0.02em] text-mutedText"
            style={{ verticalAlign: "top", lineHeight: 1, marginTop: "0.18em" }}
          >
            ({String(count).padStart(2, "0")})
          </motion.sup>
        )}
      </h1>

      <motion.div
        aria-hidden
        className="mt-[clamp(20px,2.5vw,32px)] h-px origin-left bg-line"
        initial={reduce ? false : { scaleX: 0 }}
        animate={show ? { scaleX: 1 } : undefined}
        transition={{ duration: 1.2, ease: EASE, delay: 0.3 }}
      />

      {intro && (
        <motion.p
          {...fade(0.45, 16)}
          className="mt-6 max-w-[44ch] text-[clamp(18px,1.7vw,24px)] leading-snug text-mutedText text-pretty"
        >
          {intro}
        </motion.p>
      )}
    </header>
  );
}
