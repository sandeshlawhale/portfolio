"use client";

import { MotionConfig } from "motion/react";

/** With reduced motion on, every motion animation drops its movement and keeps only fades. */
export default function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
