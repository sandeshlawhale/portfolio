"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";

/**
 * A project's screenshots as a one-at-a-time slider. Swipe or scroll sideways on touch and trackpads;
 * faint arrows appear on hover (and on keyboard focus); dashes below show how many there are and which
 * one is showing, in the accent colour.
 */
/** The distance from one slide to the next: a slide's width plus the gap between slides. */
const step = (el: HTMLElement) => {
  const [a, b] = el.children as unknown as HTMLElement[];
  return Math.max(b ? b.offsetLeft - a.offsetLeft : el.clientWidth, 1);
};

export default function GallerySlider({ images, name }: { images: string[]; name: string }) {
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const count = images.length;

  // Which slide is showing, from the scroll position (works for swipes, trackpads and the buttons alike).
  // On phones a slide is narrower than the track so the next one peeks in, and the last one can't
  // reach the left edge: being scrolled to the end means the last slide.
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const atEnd = el.scrollLeft >= el.scrollWidth - el.clientWidth - 2;
        const i = atEnd ? count - 1 : Math.round(el.scrollLeft / step(el));
        setActive(Math.min(Math.max(i, 0), count - 1));
      });
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      el.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [count]);

  const go = useCallback(
    (i: number) => {
      const el = track.current;
      if (!el) return;
      const target = Math.min(Math.max(i, 0), count - 1);
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollTo({ left: target * step(el), behavior: reduce ? "auto" : "smooth" });
    },
    [count]
  );

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      go(active - 1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      go(active + 1);
    }
  };

  const arrow =
    "absolute top-1/2 z-10 grid size-10 -translate-y-1/2 place-items-center rounded-full border border-line bg-bg/55 text-ink backdrop-blur-sm transition duration-300 hover:border-[var(--line-2)] hover:bg-bg/80 focus-visible:opacity-100 disabled:pointer-events-none disabled:!opacity-0 opacity-0 group-hover/gallery:opacity-70 hover:!opacity-100";

  return (
    <div className="flex flex-col gap-4">
      <div className="group/gallery relative">
        <div
          ref={track}
          role="region"
          aria-roledescription="carousel"
          aria-label={`${name} gallery, ${count} ${count === 1 ? "image" : "images"}`}
          tabIndex={0}
          onKeyDown={onKeyDown}
          className="flex snap-x snap-mandatory gap-2.5 overflow-x-auto md:gap-0 overscroll-x-contain rounded-[clamp(10px,1.2vw,16px)] outline-none [scrollbar-width:none] focus-visible:ring-2 focus-visible:ring-signal focus-visible:ring-offset-4 focus-visible:ring-offset-bg [&::-webkit-scrollbar]:hidden"
        >
          {images.map((src, i) => (
            <figure
              key={src}
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${count}`}
              className="relative aspect-[16/10] w-[88%] shrink-0 snap-start overflow-hidden rounded-[clamp(10px,1.2vw,16px)] bg-surface md:w-full md:rounded-none"
            >
              <Image
                src={src}
                alt={`${name}, image ${i + 1} of ${count}`}
                fill
                sizes="(min-width: 768px) 800px, 100vw"
                className="object-cover object-top"
              />
            </figure>
          ))}
        </div>

        {count > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(active - 1)}
              disabled={active === 0}
              aria-label="Previous image"
              className={`${arrow} left-3`}
            >
              <ChevronLeft className="size-4" aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => go(active + 1)}
              disabled={active === count - 1}
              aria-label="Next image"
              className={`${arrow} right-3`}
            >
              <ChevronRight className="size-4" aria-hidden />
            </button>
          </>
        )}
      </div>

      {count > 1 && (
        <div className="flex flex-wrap items-center gap-1.5" aria-label="Choose an image">
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => go(i)}
              aria-label={`Show image ${i + 1} of ${count}`}
              aria-current={i === active ? "true" : undefined}
              className="group/dash -my-2 py-2"
            >
              <span
                aria-hidden
                className={`block h-[3px] rounded-full transition-[width,background-color] duration-300 ${
                  i === active ? "w-8 bg-signal" : "w-6 bg-mutedText/70 group-hover/dash:bg-mutedText"
                }`}
              />
            </button>
          ))}
          <span className="sr-only" aria-live="polite">
            Image {active + 1} of {count}
          </span>
        </div>
      )}
    </div>
  );
}
