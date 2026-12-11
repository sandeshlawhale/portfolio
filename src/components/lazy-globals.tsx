"use client";

import dynamic from "next/dynamic";

// Loaded after the page is interactive: none of these is needed for the first paint
const CommandPalette = dynamic(() => import("@/components/command-palette/command-palette"), { ssr: false });
const AmongUsEasterEgg = dynamic(() => import("@/components/easter-egg/amoung-us"), { ssr: false });
const Konami = dynamic(() => import("@/components/easter-egg/konami"), { ssr: false });
const PowerCut = dynamic(() => import("@/components/easter-egg/power-cut"), { ssr: false });

export default function LazyGlobals() {
  return (
    <>
      <AmongUsEasterEgg />
      <Konami />
      <PowerCut />
      <CommandPalette />
    </>
  );
}
