"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { MyData } from "@/constants/data";
import { useAppContext } from "@/context/AppContext";
import Fadeup from "@/components/ui/fadeup";
import SectionHead from "@/components/home/section-head";
import LabLeetCode from "./lab-leetcode";

const CREW = [1, 4, 7, 10];

/** Bento grid of side projects and the site's hidden bits. */
export default function LabSection() {
  const { openPalette } = useAppContext();
  const [mod, setMod] = useState("Ctrl");

  useEffect(() => {
    if (/Mac|iPhone|iPad/.test(navigator.userAgent)) setMod("⌘");
  }, []);

  return (
    <section id="lab" aria-labelledby="lab-title" className="px-gutter w-full pb-[clamp(80px,12vw,160px)]">
      <SectionHead id="lab-title" title="Lab" meta="Side quests & secrets" />

      <div className="grid gap-3 pt-10 md:grid-cols-3 md:gap-4">
        {/* Terminal edition */}
        <Fadeup className="md:col-span-2">
          <a href={MyData.retro} target="_blank" rel="noopener noreferrer" className="lab-card group/card">
            <div className="label-mono flex items-center justify-between text-mutedText">
              <span>Terminal edition</span>
              <ArrowUpRight
                className="size-4 transition-transform duration-300 group-hover/card:-translate-y-0.5 group-hover/card:translate-x-0.5"
                aria-hidden
              />
            </div>
            <div className="rounded-xl border border-line bg-bg p-4 font-mono text-[13px] leading-relaxed" aria-hidden>
              <p>
                <span className="text-signal">guest@sandesh</span>
                <span className="text-mutedText">:~$</span> ssh portfolio --retro
              </p>
              <p className="text-mutedText">Connected. Type `help` to look around.</p>
              <p>
                <span className="text-signal">guest@sandesh</span>
                <span className="text-mutedText">:~$</span>{" "}
                <span className="inline-block h-[1em] w-[0.55em] translate-y-[0.15em] bg-ink group-hover/card:animate-pulse" />
              </p>
            </div>
            <p className="font-display text-[clamp(22px,2vw,30px)] font-semibold leading-tight tracking-[-0.02em]">
              The whole portfolio, as a terminal.
            </p>
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </Fadeup>

        <Fadeup delay={0.06} className="h-full">
          <LabLeetCode />
        </Fadeup>

        {/* Command menu */}
        <Fadeup delay={0.12} className="h-full">
          <button type="button" onClick={openPalette} className="lab-card group/card w-full text-left">
            <span className="label-mono text-mutedText">Command menu</span>
            <span className="flex gap-2" aria-hidden>
              {[mod, "K"].map((k) => (
                <kbd
                  key={k}
                  className="grid h-14 min-w-14 place-items-center rounded-xl border border-line-2 bg-bg px-3 font-mono text-xl shadow-[0_3px_0_var(--line-2)] transition-transform duration-200 group-hover/card:translate-y-[2px] group-hover/card:shadow-[0_1px_0_var(--line-2)]"
                >
                  {k}
                </kbd>
              ))}
            </span>
            <span className="font-display text-[clamp(22px,2vw,30px)] font-semibold leading-tight tracking-[-0.02em]">
              Everything is one shortcut away.
            </span>
          </button>
        </Fadeup>

        {/* Among Us hint */}
        <Fadeup delay={0.18} className="md:col-span-2">
          <div className="lab-card">
            <span className="label-mono text-mutedText">Classified</span>
            <ul className="flex gap-3" aria-hidden>
              {CREW.map((n, i) => (
                <li key={n} className="relative size-14 md:size-16" style={{ transform: `rotate(${(i - 1.5) * 8}deg)` }}>
                  <Image
                    src={`/assets/amoungus/AmoungUs${n}.png`}
                    alt=""
                    fill
                    sizes="64px"
                    className="object-contain grayscale transition duration-500 hover:grayscale-0"
                  />
                </li>
              ))}
            </ul>
            <p className="font-display text-[clamp(22px,2vw,30px)] font-semibold leading-tight tracking-[-0.02em]">
              There&apos;s an impostor on this page.{" "}
              <span className="text-mutedText">Try clicking my portrait a few times.</span>
            </p>
          </div>
        </Fadeup>
      </div>
    </section>
  );
}
