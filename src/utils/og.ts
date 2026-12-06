/** Shared pieces for the Open Graph images (rendered with next/og). */

export const OG_SIZE = { width: 1200, height: 630 };

export const OG = {
  bg: "#0d0e11",
  ink: "#edebe6",
  muted: "#9a9ca3",
  line: "#26282e",
  signal: "#ff8a2b",
};

/**
 * Fetches a Google font as TTF for the glyphs in `text` (next/og cannot read woff2).
 * `axes` uses the css2 syntax, e.g. "wght@500" or "opsz,wdth,wght@96,75,700" for a static instance.
 * Returns null when offline, so the image still renders with the default font.
 */
export async function loadGoogleFont(family: string, axes: string, text: string): Promise<ArrayBuffer | null> {
  try {
    const url = `https://fonts.googleapis.com/css2?family=${family.replace(/ /g, "+")}:${axes}&text=${encodeURIComponent(text)}`;
    const css = await (await fetch(url)).text();
    const src = css.match(/src: url\((.+?)\) format\('(?:opentype|truetype)'\)/)?.[1];
    if (!src) return null;
    const res = await fetch(src);
    return res.ok ? await res.arrayBuffer() : null;
  } catch {
    return null;
  }
}

/** Fonts for an OG image: condensed Bricolage Grotesque (like the site's headings) and Geist Mono for labels. */
export async function ogFonts(displayText: string, monoText: string) {
  const [display, mono] = await Promise.all([
    loadGoogleFont("Bricolage Grotesque", "opsz,wdth,wght@96,75,700", displayText),
    loadGoogleFont("Geist Mono", "wght@500", monoText),
  ]);
  return [
    ...(display ? [{ name: "Display", data: display, weight: 700 as const, style: "normal" as const }] : []),
    ...(mono ? [{ name: "Mono", data: mono, weight: 500 as const, style: "normal" as const }] : []),
  ];
}

/** next/og cannot decode WebP/AVIF: ask Cloudinary for a JPEG of the right width instead. */
export const ogImageUrl = (url: string, width: number) =>
  url.includes("res.cloudinary.com") && url.includes("/upload/")
    ? url.replace("/upload/", `/upload/f_jpg,q_80,w_${width}/`)
    : url;
