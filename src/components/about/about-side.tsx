"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import { ArrowUpRight } from "lucide-react";

import Me from "../../../public/assets/about-me.jpg";
import { MyData } from "@/constants/data";
import { useAppContext } from "@/context/AppContext";
import { getActiveResume } from "@/utils/api/resume";
import { trackEvent, getDeviceType } from "@/utils/api/analytics";
import { CHAPTERS } from "./chapters";

const EASE = [0.16, 1, 0.3, 1] as const;
const IN_OUT = [0.76, 0, 0.24, 1] as const;

/**
 * The About page's left column (tablets and up; on phones it is the portrait and résumé link):
 * - the portrait, uncovered from the bottom like the page transition. With a mouse it is black
 *   and white until hovered; on touch screens it is in colour, as on the home page,
 * - the chapter list, with the chapter being read marked in the signal colour,
 * - the résumé link, once the résumé is known (left out if there is none).
 *
 * On tall windows the whole column stays in view, the photo taking only the height left once the
 * list and link fit below it. On short windows that would squash the photo into a strip, so
 * there it keeps its portrait shape and scrolls away, and only the list and link stay in view.
 */
export default function AboutSide() {
  const { isPageLoading } = useAppContext();
  const reduce = useReducedMotion();
  const show = !isPageLoading || !!reduce;
  const [current, setCurrent] = useState<string>(CHAPTERS[0].id);
  // undefined while asking, "" when there is no résumé to link to
  const [resumeUrl, setResumeUrl] = useState<string | undefined>(undefined);

  useEffect(() => {
    getActiveResume()
      .then((data) => setResumeUrl((data.success && data.result?.url) || ""))
      .catch((error) => {
        console.error("Failed to fetch active resume", error);
        setResumeUrl("");
      });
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
    <aside
      aria-label="Portrait and chapters"
      className="@container md:tall:sticky md:tall:top-[88px] md:tall:self-start"
    >
      <motion.figure
        // 4:5 on phones and short windows. On tall ones it fills the column's width and takes the
        // height left once the list and link fit below it (88 top + 436 for the rest), but never
        // more than 4:5 (125cqw), so a narrow tablet column doesn't stretch it into a strip
        className="group/me relative m-0 aspect-[4/5] max-w-[460px] overflow-hidden rounded-2xl bg-surface md:max-w-none md:tall:aspect-auto md:tall:h-[min(125cqw,clamp(240px,calc(100svh-436px),560px))]"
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
            sizes="(min-width: 768px) 34vw, (min-width: 500px) 460px, 100vw"
            className="object-cover object-[50%_45%] contrast-[1.05] transition-[filter] duration-700 mouse:grayscale mouse:group-hover/me:grayscale-0"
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
        className="md:short:sticky md:short:top-[88px]"
      >
        {/* Phones read the chapters straight down, so only tablets and up get the list */}
        <nav aria-label="Chapters" className="label-mono mt-7 hidden border-t border-line md:block">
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

        {/* Held as a placeholder while the résumé is looked up, so nothing shifts; gone if there is none */}
        {resumeUrl !== "" && (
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
            Resume / CV <ArrowUpRight className="size-4" aria-hidden />
          </button>
        )}
      </motion.div>
    </aside>
  );
}
