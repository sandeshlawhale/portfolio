"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ArrowLeft } from "lucide-react";
import type { Project } from "@/types";
import { useAppContext } from "@/context/AppContext";

const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * Case study opening: giant title whose words rise into place, the one-line summary,
 * then the cover image revealed by a clip-path wipe. Waits for the page loader on a fresh visit.
 */
export default function CaseHero({
  project,
  index,
  total,
}: {
  project: Pick<Project, "name" | "shortDescription" | "image">;
  index: number;
  total: number;
}) {
  const { isPageLoading } = useAppContext();
  const reduce = useReducedMotion();
  const show = !isPageLoading || !!reduce;
  const cover = typeof project.image === "string" ? project.image : "";
  const words = project.name.split(/\s+/);

  return (
    <header className="px-gutter w-full pt-6">
      <motion.div
        className="label-mono flex items-center justify-between gap-4 text-mutedText"
        initial={reduce ? false : { opacity: 0 }}
        animate={show ? { opacity: 1 } : undefined}
        transition={{ duration: 0.6, delay: 0.1 }}
      >
        {/* Where you are: back to the list, then this project */}
        <nav aria-label="Breadcrumb" className="min-w-0">
          <ol className="flex min-w-0 items-center gap-2">
            <li className="shrink-0">
              <Link href="/projects" className="group inline-flex min-h-11 items-center gap-2 hover:text-ink">
                <ArrowLeft className="size-3.5 transition-transform duration-300 group-hover:-translate-x-1" aria-hidden />
                Work
              </Link>
            </li>
            <li aria-hidden className="shrink-0">
              /
            </li>
            <li aria-current="page" className="truncate text-ink">
              {project.name}
            </li>
          </ol>
        </nav>
        <span className="shrink-0">
          Case study {String(index).padStart(2, "0")} / {String(total).padStart(2, "0")}
        </span>
      </motion.div>

      <h1
        className="font-display-condensed mt-[clamp(32px,6vw,72px)] text-[clamp(56px,11vw,210px)] font-bold uppercase leading-[0.86] text-balance"
        aria-label={project.name}
      >
        {words.map((word, i) => (
          <span key={i} className="mr-[0.18em] inline-block overflow-hidden pb-[0.05em] align-top last:mr-0" aria-hidden>
            <motion.span
              className="inline-block"
              initial={reduce ? false : { y: "105%" }}
              animate={show ? { y: 0 } : undefined}
              transition={{ duration: 1, ease: EASE, delay: 0.15 + i * 0.08 }}
            >
              {word}
            </motion.span>
          </span>
        ))}
      </h1>

      {project.shortDescription && (
        <motion.p
          className="mt-8 max-w-[44ch] text-[clamp(18px,1.7vw,24px)] leading-snug text-mutedText text-pretty"
          initial={reduce ? false : { opacity: 0, y: 16 }}
          animate={show ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: 0.9, ease: EASE, delay: 0.45 }}
        >
          {project.shortDescription}
        </motion.p>
      )}

      {cover && (
        <motion.figure
          className="relative mt-[clamp(32px,5vw,64px)] aspect-[16/9] w-full overflow-hidden rounded-[clamp(12px,1.4vw,20px)] bg-surface"
          initial={reduce ? false : { clipPath: "inset(18% 6% 0% 6% round 20px)" }}
          animate={show ? { clipPath: "inset(0% 0% 0% 0% round 0px)" } : undefined}
          transition={{ duration: 1.3, ease: EASE, delay: 0.35 }}
        >
          <motion.div
            className="absolute inset-0"
            initial={reduce ? false : { scale: 1.12 }}
            animate={show ? { scale: 1 } : undefined}
            transition={{ duration: 1.6, ease: EASE, delay: 0.35 }}
          >
            <Image
              src={cover}
              alt={`${project.name} screenshot`}
              fill
              priority
              sizes="100vw"
              className="object-cover object-top"
            />
          </motion.div>
        </motion.figure>
      )}
    </header>
  );
}
