import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import Me from "../../../public/assets/me.jpg";
import { MyData } from "@/constants/data";
import { SKILLS } from "@/constants/skills";
import Fadeup from "@/components/ui/fadeup";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import HeroLeetCode from "@/components/hero/hero-leetcode";
import SectionHead from "./section-head";

const FACTS: [string, string][] = [
  ["Stack", "Next.js, TypeScript, Node.js, MongoDB"],
  ["AI", "LangChain, Gemini, n8n"],
  ["Ops", "Linux, Bash, systemd"],
  ["Off-screen", "Gym · Sketching · Anime"],
];

const SKILL_KEYS = ["react.js", "next.js", "typescript", "node.js", "mongodb", "tailwind", "framer motion", "figma", "langchain"];

export default function AboutSection() {
  return (
    <section id="about" aria-labelledby="about-title" className="px-gutter w-full pb-[clamp(80px,12vw,160px)]">
      <SectionHead id="about-title" title="About" meta="Off-screen too" />

      <div className="grid gap-[clamp(24px,5vw,80px)] pt-10 md:grid-cols-[minmax(0,4fr)_minmax(0,6fr)]">
        {/* No fade wrapper here: it would stop the photo from sticking while the text scrolls */}
        <figure className="relative aspect-[4/5] max-w-[420px] self-start overflow-hidden rounded-2xl md:sticky md:top-24 md:max-w-none">
          <Image
            src={Me}
            alt={`Portrait of ${MyData.name}`}
            fill
            sizes="(min-width: 768px) 40vw, 420px"
            placeholder="blur"
            className="object-cover"
          />
        </figure>

        <div>
          <Fadeup delay={0.05}>
            <p
              className="mb-7 font-display text-[clamp(26px,2.8vw,40px)] font-medium leading-[1.15] tracking-[-0.02em] text-pretty"
              style={{ fontVariationSettings: '"wdth" 92' }}
            >
              I enjoy building software that solves real problems with thoughtful design and clean engineering.
            </p>
          </Fadeup>
          <Fadeup delay={0.1}>
            <div className="flex max-w-[60ch] flex-col gap-4 leading-relaxed text-mutedText">
              <p>
                Outside of programming you&apos;ll usually find me in the gym, sketching, watching anime, or
                experimenting with new AI tools.
              </p>
              <p>I&apos;m always curious about how emerging technologies can make everyday software more useful.</p>
            </div>
          </Fadeup>

          <Fadeup delay={0.15}>
            <dl className="label-mono mt-9 grid grid-cols-2 border-t border-line">
              {FACTS.map(([k, v]) => (
                <div key={k} className="border-b border-line py-4 odd:pr-4">
                  <dt className="text-mutedText">{k}</dt>
                  <dd className="mt-1 text-[13px] normal-case tracking-normal text-ink">{v}</dd>
                </div>
              ))}
            </dl>
          </Fadeup>

          <Fadeup delay={0.2}>
            <div className="mt-8">
              <p className="label-mono mb-3 text-mutedText">Tools I reach for</p>
              <ul className="flex flex-wrap gap-2">
                {SKILL_KEYS.map((key) => {
                  const icon = SKILLS[key];
                  if (!icon) return null;
                  return (
                    <li key={key}>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <span
                            tabIndex={0}
                            aria-label={key}
                            className="grid size-10 place-items-center rounded-lg border border-line bg-surface p-2"
                          >
                            <Image src={icon} alt="" width={22} height={22} className="size-full object-contain" />
                          </span>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p className="capitalize">{key}</p>
                        </TooltipContent>
                      </Tooltip>
                    </li>
                  );
                })}
              </ul>
            </div>
          </Fadeup>

          <HeroLeetCode />

          <Fadeup delay={0.25}>
            <Link
              href="/about"
              className="mt-8 inline-flex h-11 items-center gap-2 rounded-full border border-line px-5 text-sm transition-colors hover:border-ink"
            >
              More about me <ArrowRight className="size-4" aria-hidden />
            </Link>
          </Fadeup>
        </div>
      </div>
    </section>
  );
}
