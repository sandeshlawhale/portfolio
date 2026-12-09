/** The About page's chapters, in order. The ids are the page's link targets (/about#about-ai). */
export const CHAPTERS = [
  { id: "about-started", n: "01", title: "Where it started", short: "Where it started", when: "2019" },
  { id: "about-products", n: "02", title: "Building real products", short: "Real products", when: "2023 – 25" },
  { id: "about-ai", n: "03", title: "Why AI changed my direction", short: "Why AI", when: "2025 →" },
  { id: "about-beyond-code", n: "04", title: "Beyond code", short: "Beyond code", when: "Always" },
  { id: "about-looking-ahead", n: "05", title: "Looking ahead", short: "Looking ahead", when: "Next" },
] as const;

export type ChapterId = (typeof CHAPTERS)[number]["id"];
