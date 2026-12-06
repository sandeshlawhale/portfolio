"use client";

import dynamic from "next/dynamic";

// Loaded after the page is interactive: neither is needed for the first paint
const CommandPalette = dynamic(() => import("@/components/command-palette/command-palette"), { ssr: false });
const AmongUsEasterEgg = dynamic(() => import("@/components/easter-egg/amoung-us"), { ssr: false });

export default function LazyGlobals() {
  return (
    <>
      <AmongUsEasterEgg />
      <CommandPalette />
    </>
  );
}
