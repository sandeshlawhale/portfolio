"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import { ArrowUpRight } from "lucide-react";

import Me from "../../../public/assets/me.jpg";
import { MyData } from "@/constants/data";
import { useAppContext } from "@/context/AppContext";
import { getActiveResume } from "@/utils/api/resume";
import { trackEvent, getDeviceType } from "@/utils/api/analytics";
import { CHAPTERS } from "./chapters";

const EASE = [0.16, 1, 0.3, 1] as const;
const IN_OUT = [0.76, 0, 0.24, 1] as const;

/**
 * The About page's left column. On wide screens it stays in view while the chapters scroll:
 * - the portrait, uncovered from the bottom like the page transition (colour on hover),
 * - the chapter list, with the chapter being read marked in the signal colour,
 * - the résumé link.
 * The photo only takes the height left once the list and the link fit below it, so the whole
 * column always fits in the window. On phones it is the portrait and the résumé link.
 */
export default function AboutSide() {
  const { isPageLoading } = useAppContext();
  const reduce = useReducedMotion();
  const show = !isPageLoading || !!reduce;
  const [current, setCurrent] = useState<string>(CHAPTERS[0].id);
  const [resumeUrl, setResumeUrl] = useState("");

  useEffect(() => {
    getActiveResume()
      .then((data) => data.success && data.result?.url && setResumeUrl(data.result.url))
      .catch((error) => console.error("Failed to fetch active resume", error));
  }, []);

  // The chapter being read is the last one whose top has passed 40% of the window
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.4;
      let id: string = CHAPTERS[0].id;
      for (const c of CHAPTERS) {
        const el = document.getElementById(c.id);
        if (el && el.getBoundingClientRect().top <= line) id = c.id;
      }
      setCurrent(id);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <aside aria-label="Portrait and chapters" className="min-[900px]:sticky min-[900px]:top-[88px] min-[900px]:self-start">
      <motion.figure
        className="group/me relative m-0 aspect-[4/5] max-w-[460px] overflow-hidden rounded-2xl bg-surface min-[900px]:aspect-auto min-[900px]:h-[clamp(200px,calc(100svh-436px),560px)] min-[900px]:max-w-none"
        initial={reduce ? false : { clipPath: "inset(100% 0% 0% 0% round 16px)" }}
        animate={show ? { clipPath: "inset(0% 0% 0% 0% round 16px)" } : undefined}
        transition={{ duration: 1.3, ease: IN_OUT, delay: 0.35 }}
      >
        <motion.div
          className="absolute inset-0"
          initial={reduce ? false : { scale: 1.15 }}
          animate={show ? { scale: 1 } : undefined}
          transition={{ duration: 1.8, ease: EASE, delay: 0.35 }}
        >
          <Image
            src={Me}
            alt={`Portrait of ${MyData.name}`}
            fill
            priority
            placeholder="blur"
            sizes="(min-width: 900px) 34vw, (min-width: 500px) 460px, 100vw"
            className="object-cover object-[50%_30%] contrast-[1.05] grayscale transition-[filter] duration-700 group-hover/me:grayscale-0"
          />
        </motion.div>
        <figcaption className="label-mono absolute inset-x-0 bottom-0 flex justify-end bg-gradient-to-b from-transparent to-black/55 px-4 py-3.5 text-[11.5px] text-white">
          {MyData.name}
        </figcaption>
      </motion.figure>

      <motion.div
        initial={reduce ? false : { opacity: 0, y: 16 }}
        animate={show ? { opacity: 1, y: 0 } : undefined}
        transition={{ duration: 0.9, ease: EASE, delay: 0.6 }}
      >
        {/* Phones read the chapters straight down, so only wide screens get the list */}
        <nav aria-label="Chapters" className="label-mono mt-7 hidden border-t border-line min-[900px]:block">
          <ol>
            {CHAPTERS.map((c) => {
              const on = c.id === current;
              return (
                <li key={c.id}>
                  <a
                    href={`#${c.id}`}
                    aria-current={on ? "location" : undefined}
                    className={`relative grid min-h-11 grid-cols-[34px_1fr_auto] items-center gap-2 border-b border-line transition-colors duration-300 hover:text-ink ${
                      on ? "text-ink" : "text-mutedText"
                    }`}
                  >
                    <span
                      aria-hidden
                      className={`absolute inset-x-0 -bottom-px h-px origin-left bg-signal transition-transform duration-700 ease-out-expo ${
                        on ? "scale-x-100" : "scale-x-0"
                      }`}
                    />
                    <span className={`tabular-nums ${on ? "text-signal" : ""}`}>{c.n}</span>
                    <span>{c.short}</span>
                    <span className="text-[var(--ink-faint)]">{c.when}</span>
                  </a>
                </li>
              );
            })}
          </ol>
        </nav>

        <button
          type="button"
          disabled={!resumeUrl}
          onClick={() => {
            trackEvent({
              type: "interaction",
              category: "about",
              event: "resume_clicked",
              metadata: { device: getDeviceType() },
            });
            window.open(resumeUrl, "_blank", "noopener");
          }}
          className="mt-6 inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border border-[var(--line-2)] px-5 text-[15px] transition-colors hover:border-ink disabled:cursor-wait disabled:opacity-60"
        >
          Résumé / CV <ArrowUpRight className="size-4" aria-hidden />
        </button>
      </motion.div>
    </aside>
  );
}
