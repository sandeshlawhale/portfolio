/**
 * Server-side data access for public pages (Server Components only).
 * Reads MongoDB directly instead of calling our own API over HTTP, so pages
 * render with their data and no loading skeletons.
 */
import type { Project, Work } from "@/types";

// Mongoose documents -> plain JSON (ObjectId and Date become strings) for client components
const toPlain = <T>(value: unknown): T => JSON.parse(JSON.stringify(value));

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
    return toPlain<Project[]>(docs);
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
