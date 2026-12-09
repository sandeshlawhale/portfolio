/**
 * Server-side data access for public pages (Server Components only).
 * Reads MongoDB directly instead of calling our own API over HTTP, so pages
 * render with their data and no loading skeletons.
 */
import type { Project, Testimonial, Work } from "@/types";
import { projectSlug, slugify } from "@/utils/slug";

// Mongoose documents -> plain JSON (ObjectId and Date become strings) for client components
const toPlain = <T>(value: unknown): T => JSON.parse(JSON.stringify(value));

/**
 * .lean() skips the model's backward-compatibility hook, so map the old field names here
 * (techstack, description[], gitlink, demoLink) the same way.
 */
type LegacyProject = Project & { techstack?: string[]; gitlink?: string; demoLink?: string; description: string | string[] };
const normalizeProject = (raw: LegacyProject): Project => ({
  ...raw,
  description: Array.isArray(raw.description) ? raw.description.join("") : raw.description || "",
  techStack: raw.techStack?.length ? raw.techStack : raw.techstack || [],
  quickInfo: raw.quickInfo || {},
  links: {
    ...raw.links,
    github: raw.links?.github || raw.gitlink || "",
    live: raw.links?.live || raw.demoLink || "",
    other: raw.links?.other || [],
  },
  gallery: raw.gallery || [],
});

async function db() {
  // Imported lazily so a missing MONGODB_URI fails here (and is caught), not at build import time
  const { default: connectDB } = await import("@/lib/mongodb");
  await connectDB();
}

export async function getFeaturedProjects(limit = 4): Promise<Project[]> {
  try {
    await db();
    const { default: ProjectModel } = await import("@/models/Project");
    const docs = await ProjectModel.find({ draft: false })
      .sort({ featured: -1, createdAt: -1 })
      .limit(limit)
      .lean();
    return toPlain<LegacyProject[]>(docs).map(normalizeProject);
  } catch (error) {
    console.error("getFeaturedProjects failed:", error);
    return [];
  }
}

export async function getWorks(): Promise<Work[]> {
  try {
    await db();
    const { default: WorkModel } = await import("@/models/Work");
    const docs = await WorkModel.find({}).sort({ "duration.start": -1 }).lean();
    return toPlain<Work[]>(docs);
  } catch (error) {
    console.error("getWorks failed:", error);
    return [];
  }
}

/** All published projects, newest featured first. */
export async function getPublishedProjects(): Promise<Project[]> {
  try {
    await db();
    const { default: ProjectModel } = await import("@/models/Project");
    const docs = await ProjectModel.find({ draft: false }).sort({ featured: -1, createdAt: -1 }).lean();
    return toPlain<LegacyProject[]>(docs).map(normalizeProject);
  } catch (error) {
    console.error("getPublishedProjects failed:", error);
    return [];
  }
}

export interface CaseStudy {
  project: Project;
  index: number; // 1-based position in the work list
  total: number;
  next: Project | null;
  testimonial: Testimonial | null;
}

/** One published project by URL slug, with the next project (wrapping around) and its testimonial. */
export async function getCaseStudy(slug: string): Promise<CaseStudy | null> {
  const projects = await getPublishedProjects();
  let i = projects.findIndex((p) => projectSlug(p) === slug);
  // Also open from the address made from the name, so links keep working once a short slug is saved
  // (the page then redirects to the short one)
  if (i === -1) i = projects.findIndex((p) => slugify(p.name) === slug);
  if (i === -1) return null;

  const project = projects[i];
  const next = projects.length > 1 ? projects[(i + 1) % projects.length] : null;
  const testimonial = project.testimonial ? await getTestimonial(project.testimonial) : null;
  return { project, index: i + 1, total: projects.length, next, testimonial };
}

/** An approved testimonial by id (null if missing or not approved). */
export async function getTestimonial(id: string): Promise<Testimonial | null> {
  try {
    await db();
    const { default: TestimonialModel } = await import("@/models/Testimonial");
    const doc = await TestimonialModel.findOne({ _id: id, isActive: true }).select("-email").lean();
    return doc ? toPlain<Testimonial>(doc) : null;
  } catch (error) {
    console.error("getTestimonial failed:", error);
    return null;
  }
}

/** Approved testimonials for the home page, featured first. Emails are never sent to the page. */
export async function getTestimonials(limit = 3): Promise<Testimonial[]> {
  try {
    await db();
    const { default: TestimonialModel } = await import("@/models/Testimonial");
    const docs = await TestimonialModel.find({ isActive: true })
      .select("-email")
      .sort({ isFeatured: -1, createdAt: -1 })
      .limit(limit)
      .lean();
    return toPlain<Testimonial[]>(docs);
  } catch (error) {
    console.error("getTestimonials failed:", error);
    return [];
  }
}

/** Just what a project list row needs, so full descriptions aren't shipped to the browser. */
export type ProjectSummary = Pick<Project, "_id" | "name" | "slug" | "image" | "shortDescription" | "category" | "quickInfo">;

export const toSummary = (p: Project): ProjectSummary => ({
  _id: p._id,
  name: p.name,
  slug: p.slug,
  image: p.image,
  shortDescription: p.shortDescription,
  category: p.category,
  quickInfo: { status: p.quickInfo?.status },
});
