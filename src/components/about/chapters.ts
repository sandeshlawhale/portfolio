/** The About page's chapters, in order. The ids are the page's link targets (/about#about-ai). */
export const CHAPTERS = [
  { id: "about-started", n: "01", title: "Where it started", short: "Where it started", when: "2021" },
  { id: "about-products", n: "02", title: "Building for real people", short: "Real people", when: "Then" },
  // The id stays "about-ai" so old links to /about#about-ai keep working
  { id: "about-ai", n: "03", title: "After hours", short: "After hours", when: "Now" },
  { id: "about-beyond-code", n: "04", title: "Beyond code", short: "Beyond code", when: "Always" },
  { id: "about-looking-ahead", n: "05", title: "Looking ahead", short: "Looking ahead", when: "Next" },
] as const;

export type ChapterId = (typeof CHAPTERS)[number]["id"];
