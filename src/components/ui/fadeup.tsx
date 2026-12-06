"use client";

import { useEffect, useRef } from "react";
import { useAppContext } from "@/context/AppContext";

// One observer for every Fadeup on the page instead of one per element
let observer: IntersectionObserver | null = null;
const getObserver = () =>
  (observer ??= new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        e.target.classList.add("is-in");
        observer?.unobserve(e.target);
      }
    },
    { rootMargin: "0px 0px -10% 0px" }
  ));

/**
 * Fades its content up once it scrolls into view (after the boot loader has finished).
 * Plain CSS transitions, so it costs nothing per frame; see `.fadeup` in globals.css.
 */
const Fadeup = ({
  children,
  delay = 0,
  duration = 0.6,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  duration?: number;
  className?: string;
}) => {
  const { isPageLoading } = useAppContext();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || isPageLoading) return;
    const io = getObserver();
    io.observe(el);
    return () => io.unobserve(el);
  }, [isPageLoading]);

  return (
    <div
      ref={ref}
      className={`fadeup ${className}`}
      style={{ "--fade-delay": `${delay}s`, "--fade-duration": `${duration}s` } as React.CSSProperties}
    >
      {children}
    </div>
  );
};

export default Fadeup;
