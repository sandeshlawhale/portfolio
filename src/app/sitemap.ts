import type { MetadataRoute } from "next";
import { getPublishedProjects } from "@/lib/data";
import { projectSlug } from "@/utils/slug";

const BASE_URL = "https://sandeshlawhale.vercel.app";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const routes: { path: string; priority: number }[] = [
    { path: "", priority: 1 },
    { path: "/projects", priority: 0.9 },
    { path: "/about", priority: 0.8 },
    { path: "/skills", priority: 0.7 },
    { path: "/contact", priority: 0.7 },
    { path: "/testimonials", priority: 0.6 },
  ];

  const pages: MetadataRoute.Sitemap = routes.map(({ path, priority }) => ({
    url: `${BASE_URL}${path}`,
    lastModified: new Date(),
    changeFrequency: "monthly",
    priority,
  }));

  const caseStudies: MetadataRoute.Sitemap = (await getPublishedProjects()).map((p) => ({
    url: `${BASE_URL}/projects/${projectSlug(p)}`,
    lastModified: p.updatedAt ? new Date(p.updatedAt) : new Date(),
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  return [...pages, ...caseStudies];
}
