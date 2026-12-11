"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ProjectSummary } from "@/lib/data";
import { trackEvent, getDeviceType } from "@/utils/api/analytics";
import Fadeup from "@/components/ui/fadeup";
import SectionHead from "./section-head";
import { projectSlug } from "@/utils/slug";

const imageOf = (p: ProjectSummary) => (typeof p.image === "string" ? p.image : "");
const tagOf = (p: ProjectSummary) => p.category || p.quickInfo?.status || "Project";
const SLIDE = "transform 700ms cubic-bezier(0.16, 1, 0.3, 1)";

/**
 * Projects as a big index list. On devices with a fine pointer, hovering a row shows
 * its screenshot floating under the cursor; on touch screens each row shows its image inline.
 * Moving to another row slides the next screenshot into the frame from the direction of
 * that row: from below when moving down the list, from above when moving up.
 */
export default function WorkIndex({
  projects,
  title = "Work",
  meta,
  showAllLink = true,
  headingLevel = "h2",
  showHead = true,
}: {
  projects: ProjectSummary[];
  title?: string;
  meta?: string;
  showAllLink?: boolean;
  headingLevel?: "h1" | "h2";
  /** Off when the page's own heading already introduces the list. */
  showHead?: boolean;
}) {
  const peekRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  // The screenshot in the frame, and the one it replaced (null: nothing to slide from)
  const [shown, setShown] = useState<number | null>(null);
  const [from, setFrom] = useState<number | null>(null);
  const reduceMotion = useRef(false);
  const target = useRef({ x: 0, y: 0 });
  const pos = useRef<{ x: number; y: number } | null>(null);
  const active = hovered !== null;

  // Ease the preview towards the pointer each frame, only while a row is hovered
  useEffect(() => {
    if (!active || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const k = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : 0.14;
    // First hover: start under the pointer; later hovers glide from where the preview last was
    const p = (pos.current ??= { ...target.current });
    let raf = 0;

    const onMove = (e: PointerEvent) => {
      target.current = { x: e.clientX, y: e.clientY };
    };
    const loop = () => {
      p.x += (target.current.x - p.x) * k;
      p.y += (target.current.y - p.y) * k;
      const tilt = Math.max(-8, Math.min(8, (target.current.x - p.x) * 0.04));
      if (peekRef.current) {
        peekRef.current.style.transform = `translate3d(${p.x}px, ${p.y}px, 0) translate(-50%, -50%) rotate(${tilt}deg)`;
      }
      raf = requestAnimationFrame(loop);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    raf = requestAnimationFrame(loop);
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, [active]);

  useEffect(() => {
    reduceMotion.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  const enterRow = (i: number) => {
    // When the preview was hidden, the new screenshot is simply there; otherwise it slides in
    setFrom(hovered === null ? null : shown);
    setShown(i);
    setHovered(i);
  };

  /** Where a screenshot sits: above the frame, in it, or below it, and whether it slides there. */
  const slideStyle = (i: number): React.CSSProperties => {
    const y = shown === null || i === shown ? 0 : i < shown ? -100 : 100;
    // Rows jumped over would sweep across the frame, so they move without animating
    const between = from !== null && shown !== null && i > Math.min(from, shown) && i < Math.max(from, shown);
    const animate = from !== null && !between && !reduceMotion.current;
    return { transform: `translate3d(0, ${y}%, 0)`, transition: animate ? SLIDE : "none" };
  };

  // Rows sit one level below the section heading
  const RowHeading = headingLevel === "h1" ? "h2" : "h3";

  if (projects.length === 0) return null;

  return (
    <section
      id="work"
      aria-labelledby={showHead ? "work-title" : undefined}
      aria-label={showHead ? undefined : title}
      className="px-gutter w-full pb-[clamp(80px,12vw,160px)]"
    >
      {showHead && <SectionHead id="work-title" title={title} meta={meta} as={headingLevel} />}

      <ul className="group/rows" onMouseLeave={() => setHovered(null)}>
        {projects.map((p, i) => (
          <li key={p._id}>
            <Fadeup delay={i * 0.06}>
              <Link
                href={`/projects/${projectSlug(p)}`}
                onMouseEnter={(e) => {
                  target.current = { x: e.clientX, y: e.clientY };
                  enterRow(i);
                }}
                onFocus={() => setHovered(null)}
                onClick={() =>
                  trackEvent({
                    type: "interaction",
                    category: "project",
                    subCategory: p._id,
                    event: "project_view_clicked",
                    metadata: { device: getDeviceType() },
                  })
                }
                className="group/row grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-4 border-b border-line py-6 transition-[color,padding] duration-500 ease-out-expo group-hover/rows:text-mutedText hover:!text-ink md:grid-cols-[minmax(0,5fr)_minmax(0,4fr)_minmax(0,2fr)_auto] md:py-7 md:hover:px-3"
              >
                {imageOf(p) && (
                  <span className="relative col-span-full block aspect-[16/10] overflow-hidden rounded-[10px] bg-surface md:hidden">
                    <Image
                      src={imageOf(p)}
                      alt={`${p.name} screenshot`}
                      fill
                      sizes="100vw"
                      className="object-cover object-top"
                    />
                  </span>
                )}
                <RowHeading
                  className="font-display text-[clamp(26px,3.4vw,52px)] font-semibold leading-none tracking-[-0.03em]"
                  style={{ fontVariationSettings: '"wdth" 85' }}
                >
                  {p.name}
                </RowHeading>
                <span className="hidden text-[15px] leading-snug text-mutedText md:line-clamp-2">
                  {p.shortDescription}
                </span>
                <span className="label-mono hidden text-mutedText md:block">
                  {tagOf(p)}
                </span>
                <span
                  aria-hidden
                  className="grid size-11 place-items-center rounded-full border border-line transition duration-500 ease-out-expo group-hover/row:-rotate-45 group-hover/row:border-transparent group-hover/row:bg-signal group-hover/row:text-on-signal"
                >
                  <ArrowRight className="size-4" />
                </span>
              </Link>
            </Fadeup>
          </li>
        ))}
      </ul>

      {showAllLink && (
        <Fadeup>
          <Link
            href="/projects"
            className="mt-8 inline-flex h-11 items-center gap-2 rounded-full border border-line px-5 text-sm transition-colors hover:border-ink"
          >
            All projects <ArrowRight className="size-4" aria-hidden />
          </Link>
        </Fadeup>
      )}

      {/* Floating preview (decorative; fine pointers only) */}
      <div
        ref={peekRef}
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-30 hidden aspect-[16/10] w-[380px] overflow-hidden rounded-xl shadow-[0_30px_80px_rgba(0,0,0,0.45)] [@media(hover:hover)_and_(pointer:fine)]:md:block"
        style={{
          opacity: hovered === null ? 0 : 1,
          transition: "opacity 300ms",
        }}
      >
        {projects.map((p, i) =>
          imageOf(p) ? (
            <div key={p._id} className="absolute inset-0 will-change-transform" style={slideStyle(i)}>
              <Image src={imageOf(p)} alt="" fill sizes="380px" className="object-cover object-top" />
            </div>
          ) : null,
        )}
        <span className="label-mono absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-signal px-3.5 py-2 text-on-signal">
          View project
        </span>
      </div>
    </section>
  );
}
