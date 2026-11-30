import type { MetadataRoute } from "next";

const BASE_URL = "https://sandeshlawhale.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes: { path: string; priority: number }[] = [
    { path: "", priority: 1 },
    { path: "/projects", priority: 0.9 },
    { path: "/about", priority: 0.8 },
    { path: "/skills", priority: 0.7 },
    { path: "/contact", priority: 0.7 },
    { path: "/testimonials", priority: 0.6 },
  ];

  return routes.map(({ path, priority }) => ({
    url: `${BASE_URL}${path}`,
    lastModified: new Date(),
    changeFrequency: "monthly",
    priority,
  }));
}
