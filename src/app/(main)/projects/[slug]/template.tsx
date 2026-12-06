"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { useAppContext } from "@/context/AppContext";

/**
 * Re-mounts on every case study navigation. When arriving from another page (not on a fresh
 * load, where the page loader already covers the screen), a panel wipes upwards off the page.
 */
export default function CaseStudyTemplate({ children }: { children: React.ReactNode }) {
  const { isPageLoading } = useAppContext();
  const reduce = useReducedMotion();
  // Decided once, at mount: later changes to the loader state must not replay the wipe
  const [wipe] = useState(() => !isPageLoading);

  return (
    <>
      {wipe && !reduce && (
        <motion.div
          aria-hidden
          className="pointer-events-none fixed inset-0 z-[70] bg-ink"
          initial={{ clipPath: "inset(0% 0% 0% 0%)" }}
          animate={{ clipPath: "inset(0% 0% 100% 0%)" }}
          transition={{ duration: 0.75, ease: [0.76, 0, 0.24, 1], delay: 0.05 }}
        />
      )}
      {children}
    </>
  );
}
