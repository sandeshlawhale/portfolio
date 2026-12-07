"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ArrowUpRight } from "lucide-react";

import HeroPhoto from "../../../public/assets/hero.webp";
import { MyData } from "@/constants/data";
import { useAppContext } from "@/context/AppContext";
import { getActiveResume } from "@/utils/api/resume";
import { trackEvent, getDeviceType } from "@/utils/api/analytics";
import LocalTime from "./local-time";

const NAME_LINES = ["Sandesh", "Lawhale"];
const EASE = [0.16, 1, 0.3, 1] as const;

const track = (event: string) =>
  trackEvent({ type: "interaction", category: "hero", event, metadata: { device: getDeviceType() } });

/** Letters rise into place once the page loader has finished. */
function SplitLine({ text, line, show }: { text: string; line: number; show: boolean }) {
  const reduce = useReducedMotion();
  return (
    <span className={`block overflow-hidden pb-[0.04em] ${line === 1 ? "text-right" : ""}`} aria-hidden>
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
    </span>
  );
}

export default function HeroSection() {
  const { isPageLoading, increaseAmongUsCount } = useAppContext();
  const reduce = useReducedMotion();
  const show = !isPageLoading;
  const [resumeUrl, setResumeUrl] = useState("");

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
      aria-labelledby="hero-name"
      className="px-gutter relative grid min-h-[calc(100svh-4rem)] w-full grid-rows-[auto_1fr_auto] pb-7 pt-6"
    >
      {/* Intro + actions */}
      <motion.div {...appear(0.5)} className="flex flex-col justify-between gap-6 md:flex-row md:items-start">
        <p className="max-w-[36ch] text-lg leading-relaxed text-mutedText md:text-xl">
          I design and build <span className="text-ink">full-stack applications</span> with a growing focus on{" "}
          <span className="text-ink">AI, LLMs and intelligent automation</span>.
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

      {/* Name + portrait */}
      <div className="relative flex flex-col justify-end pt-10">
        <motion.button
          type="button"
          {...appear(0.9)}
          onClick={increaseAmongUsCount}
          aria-label="Photo of Sandesh. Some say clicking it a few times does something."
          className="group relative mb-5 aspect-[4/5] w-[clamp(96px,12vw,180px)] -rotate-3 overflow-hidden rounded-[10px] md:absolute md:bottom-0 md:left-0 md:mb-0 cursor-pointer"
        >
          <Image
            src={HeroPhoto}
            alt=""
            priority
            sizes="(min-width: 768px) 12vw, 96px"
            placeholder="blur"
            className="h-full w-full object-cover object-[62%_30%] grayscale transition duration-700 ease-out-expo group-hover:scale-105 group-hover:grayscale-0"
          />
        </motion.button>

        <h1
          id="hero-name"
          aria-label={MyData.name}
          className="font-display-condensed text-[23vw] font-extrabold uppercase leading-[0.8] md:tracking-[-0.02em] md:text-[clamp(72px,17.5vw,330px)]"
        >
          {NAME_LINES.map((t, i) => (
            <SplitLine key={t} text={t} line={i} show={show} />
          ))}
        </h1>
      </div>

      {/* Meta row */}
      <motion.dl
        {...appear(1.1)}
        className="label-mono mt-7 grid grid-cols-2 gap-x-5 gap-y-4 border-t border-line pt-4 md:grid-cols-4"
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
