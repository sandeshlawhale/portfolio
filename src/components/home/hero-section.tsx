"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ArrowUpRight } from "lucide-react";

import HeroPhoto from "../../../public/assets/hero.webp";
import { MyData } from "@/constants/data";
import { useAppContext } from "@/context/AppContext";
import { useIsMobile } from "@/hooks/use-mobile";
import { getActiveResume } from "@/utils/api/resume";
import { trackEvent, getDeviceType } from "@/utils/api/analytics";
import LocalTime from "./local-time";

const NAME_LINES = ["Sandesh", "Lawhale"];
const EASE = [0.16, 1, 0.3, 1] as const;
/** Hovering the portrait squeezes each name line toward its own edge by this much. */
const SQUEEZE = 0.6;
const TILT = 1.5;
const HOVER = { duration: 0.8, ease: EASE };
/**
 * Portrait reveal: a wipe from left to right. The left edge stays put and the right edge
 * opens across, on an ease-in-out curve (cubic-bezier 0.76, 0, 0.24, 1) so it starts
 * gently, travels quickly through the middle and settles softly.
 */
const WIPE_HIDDEN = "inset(0% 100% 0% 0% round 10px)";
const WIPE_SHOWN = "inset(0% 0% 0% 0% round 10px)";
const REVEAL = { duration: 0.95, ease: [0.76, 0, 0.24, 1] as const, delay: 0.45 };

const track = (event: string) =>
  trackEvent({ type: "interaction", category: "hero", event, metadata: { device: getDeviceType() } });

/**
 * Letters rise into place once the page loader has finished. While the portrait is
 * hovered the line squeezes horizontally toward its edge (left for line 0, right for line 1).
 */
function SplitLine({ text, line, show, squeeze }: { text: string; line: number; show: boolean; squeeze: boolean }) {
  const reduce = useReducedMotion();
  return (
    <motion.span
      className={`block overflow-hidden pb-[0.04em] ${line === 1 ? "text-right" : ""}`}
      style={{ originX: line === 1 ? 1 : 0 }}
      animate={{ scaleX: squeeze ? SQUEEZE : 1 }}
      transition={reduce ? { duration: 0 } : HOVER}
      aria-hidden
    >
      {[...text].map((ch, i) => (
        <motion.span
          key={i}
          className="inline-block"
          initial={reduce ? false : { y: "105%" }}
          animate={show || reduce ? { y: 0 } : undefined}
          transition={{ duration: 1.1, ease: EASE, delay: (line * 7 + i) * 0.035 }}
        >
          {ch}
        </motion.span>
      ))}
    </motion.span>
  );
}

export default function HeroSection() {
  const { isPageLoading, increaseAmongUsCount } = useAppContext();
  const reduce = useReducedMotion();
  const show = !isPageLoading;
  const [resumeUrl, setResumeUrl] = useState("");
  const [hovered, setHovered] = useState(false);
  // Phones get the reveal only: no tilt, no grayscale, no zoom, no name squeeze.
  const isMobile = useIsMobile();
  const active = hovered && !isMobile;

  useEffect(() => {
    getActiveResume()
      .then((data) => data.success && data.result?.url && setResumeUrl(data.result.url))
      .catch((error) => console.error("Failed to fetch active resume", error));
  }, []);

  const appear = (delay: number) => ({
    initial: reduce ? false : { opacity: 0, y: 16 },
    animate: show || reduce ? { opacity: 1, y: 0 } : undefined,
    transition: { duration: 0.9, ease: EASE, delay },
  });

  return (
    <section
      id="top"
      aria-labelledby="hero-name"
      className="px-gutter relative flex min-h-[calc(100svh-4rem)] w-full flex-col pb-7 pt-6"
    >
      {/* Name + portrait */}
      <div className="relative">
        {/* Phones: portrait stacked above the name. md+: it sits behind the name, between the two lines */}
        <motion.button
          type="button"
          onClick={increaseAmongUsCount}
          onHoverStart={() => setHovered(true)}
          onHoverEnd={() => setHovered(false)}
          onFocus={() => setHovered(true)}
          onBlur={() => setHovered(false)}
          aria-label="Photo of Sandesh. Some say clicking it a few times does something."
          initial={reduce ? false : { clipPath: WIPE_HIDDEN, rotate: TILT }}
          animate={
            show || reduce
              ? { clipPath: WIPE_SHOWN, rotate: active || isMobile ? 0 : TILT, scale: active ? 1.04 : 1 }
              : undefined
          }
          transition={{
            clipPath: reduce ? { duration: 0 } : REVEAL,
            // On phones the tilt is dropped instantly, while the wipe still hides the photo.
            rotate: reduce || isMobile ? { duration: 0 } : HOVER,
            scale: reduce ? { duration: 0 } : HOVER,
          }}
          className="relative mb-6 block aspect-[16/10] w-full cursor-pointer overflow-hidden rounded-[10px] md:absolute md:inset-x-[30%] md:inset-y-[8%] md:z-0 md:mb-0 md:aspect-auto md:w-auto"
        >
          <Image
            src={HeroPhoto}
            alt=""
            priority
            sizes="(min-width: 768px) 40vw, 100vw"
            placeholder="blur"
            className={`h-full w-full object-cover object-[62%_35%] transition-[filter] duration-700 ease-out-expo ${
              active ? "grayscale-0" : "md:grayscale"
            }`}
          />
        </motion.button>

        <h1
          id="hero-name"
          aria-label={MyData.name}
          className="pointer-events-none relative z-10 font-display-condensed text-[23vw] font-extrabold uppercase leading-[0.8] md:tracking-[-0.02em] md:text-[clamp(72px,17.5vw,330px)]"
        >
          {NAME_LINES.map((t, i) => (
            <SplitLine key={t} text={t} line={i} show={show} squeeze={active} />
          ))}
        </h1>
      </div>

      {/* Intro + actions */}
      <motion.div {...appear(0.8)} className="mb-7 mt-8 flex flex-col justify-between gap-6 md:mt-10 md:flex-row md:items-end">
        <p className="max-w-[36ch] text-lg leading-relaxed text-mutedText md:text-xl">
          I design and build <span className="text-ink">Full-Stack Applications</span> with a growing focus on{" "}
          <span className="text-ink">AI, LLM and Automation</span>.
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={!resumeUrl}
            onClick={() => {
              track("resume_clicked");
              window.open(resumeUrl, "_blank", "noopener");
            }}
            className="inline-flex h-11 items-center gap-2 rounded-full border border-line px-5 text-sm transition-colors hover:border-ink disabled:cursor-wait disabled:opacity-60 cursor-pointer"
          >
            Resume / CV <ArrowUpRight className="size-4" aria-hidden />
          </button>
          <Link
            href="/contact"
            onClick={() => track("lets_talk_clicked")}
            className="inline-flex h-11 items-center gap-2 rounded-full bg-signal px-5 text-sm font-medium text-on-signal transition-transform duration-500 ease-out-expo hover:scale-[1.03]"
          >
            Let&apos;s talk
          </Link>
        </div>
      </motion.div>

      {/* Meta row */}
      <motion.dl
        {...appear(1.1)}
        className="label-mono mt-auto grid grid-cols-2 gap-x-5 gap-y-4 border-t border-line pt-4 md:grid-cols-4"
      >
        {[
          ["Role", "Full-stack developer"],
          ["Focus", "AI · LLMs · Automation"],
          ["Based in", `${MyData.state}, ${MyData.country}`],
        ].map(([k, v]) => (
          <div key={k} className="flex flex-col gap-1">
            <dt className="text-mutedText">{k}</dt>
            <dd className="text-[14px] text-ink">{v}</dd>
          </div>
        ))}
        <div className="flex flex-col gap-1">
          <dt className="text-mutedText">Local time</dt>
          <dd className="text-[14px] text-ink">
            <LocalTime />
          </dd>
        </div>
      </motion.dl>
    </section>
  );
}
