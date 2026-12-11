import type { Metadata } from "next";
import { permanentRedirect } from "next/navigation";

import { getPublishedProjects, toSummary } from "@/lib/data";
import { projectSlug } from "@/utils/slug";
import WorkIndex from "@/components/home/work-index";
import Footer from "@/components/footer/footer";
import PageReady from "@/components/home/page-ready";
import PageHead from "@/components/page/page-head";
import JsonLd from "@/components/seo/json-ld";
import { PERSON_ID, WEBSITE_ID, absoluteUrl, breadcrumbs, pageMetadata } from "@/utils/seo";

export const revalidate = 60;

export const metadata: Metadata = pageMetadata({
  title: "Projects",
  description:
    "Case studies of web apps, AI products and mobile apps built by Sandesh Lawhale, each with the problem, the build and what shipped.",
  path: "/projects",
});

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
      <JsonLd
        data={{
          "@graph": [
            {
              "@type": "CollectionPage",
              "@id": `${absoluteUrl("/projects")}#page`,
              url: absoluteUrl("/projects"),
              name: "Projects by Sandesh Lawhale",
              isPartOf: { "@id": WEBSITE_ID },
              about: { "@id": PERSON_ID },
              mainEntity: {
                "@type": "ItemList",
                itemListElement: projects.map((p, i) => ({
                  "@type": "ListItem",
                  position: i + 1,
                  name: p.name,
                  url: absoluteUrl(`/projects/${projectSlug(p)}`),
                })),
              },
            },
            breadcrumbs([
              { name: "Home", path: "/" },
              { name: "Projects", path: "/projects" },
            ]),
          ],
        }}
      />
      <PageReady />
      <div className="w-full">
        <PageHead
          title="All work"
          accent="work"
          count={projects.length}
          kicker="Index"
          meta={`${projects.length} ${projects.length === 1 ? "project" : "projects"}`}
          intro="Web apps, AI products and a few mobile apps. Each one opens into the story of how it was built."
        />
        {projects.length > 0 ? (
          <div className="pt-[clamp(40px,6vw,88px)]">
            <WorkIndex
              projects={projects.map(toSummary)}
              title="All work"
              showAllLink={false}
              headingLevel="h1"
              showHead={false}
            />
          </div>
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
