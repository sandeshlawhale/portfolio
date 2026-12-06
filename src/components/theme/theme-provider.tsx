"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";

/**
 * Two themes that tell the "two shifts" story:
 * - night (default): building AI products after hours
 * - day: Linux administrator at TCS
 * Stored as `data-theme` on <html>. next-themes sets it before paint, so there is no flash.
 */
export const THEMES = ["night", "day"] as const;
export type Shift = (typeof THEMES)[number];

export default function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider
      attribute="data-theme"
      themes={[...THEMES]}
      defaultTheme="night"
      enableSystem={false}
      storageKey="shift"
      disableTransitionOnChange
    >
      {children}
    </NextThemesProvider>
  );
}
