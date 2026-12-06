import type { Metadata } from "next";
import { permanentRedirect } from "next/navigation";

import { getPublishedProjects, toSummary } from "@/lib/data";
import { projectSlug } from "@/utils/slug";
import WorkIndex from "@/components/home/work-index";
import Footer from "@/components/footer/footer";
import PageReady from "@/components/home/page-ready";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Projects",
  description: "Case studies of web apps, AI products and mobile apps built by Sandesh Lawhale.",
  alternates: { canonical: "/projects" },
};

type Props = { searchParams: Promise<{ id?: string }> };

export default async function ProjectsPage({ searchParams }: Props) {
  const [{ id }, projects] = await Promise.all([searchParams, getPublishedProjects()]);

  // Links shared before case studies existed looked like /projects?id=<mongo id>
  if (id) {
    const match = projects.find((p) => p._id === id);
    if (match) permanentRedirect(`/projects/${projectSlug(match)}`);
  }

  return (
    <>
      <PageReady />
      <div className="w-full pt-[clamp(24px,5vw,64px)]">
        {projects.length > 0 ? (
          <WorkIndex
            projects={projects.map(toSummary)}
            title="All work"
            meta={`${projects.length} ${projects.length === 1 ? "project" : "projects"}`}
            showAllLink={false}
            headingLevel="h1"
          />
        ) : (
          <p className="px-gutter py-32 text-center text-mutedText">No projects to show yet.</p>
        )}
        <div className="px-gutter w-full">
          <Footer />
        </div>
      </div>
    </>
  );
}
