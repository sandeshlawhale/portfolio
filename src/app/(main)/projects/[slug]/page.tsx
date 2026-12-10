import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";

import { getCaseStudy, getPublishedProjects } from "@/lib/data";
import { projectSlug } from "@/utils/slug";
import Fadeup from "@/components/ui/fadeup";
import Footer from "@/components/footer/footer";
import PageReady from "@/components/home/page-ready";
import CaseHero from "@/components/case-study/case-hero";
import RichText, { hasText } from "@/components/case-study/rich-text";
import Quote from "@/components/case-study/quote";
import NextProject from "@/components/case-study/next-project";
import GallerySlider from "@/components/case-study/gallery-slider";

export const revalidate = 60;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const projects = await getPublishedProjects();
  return projects.map((p) => ({ slug: projectSlug(p) }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const cs = await getCaseStudy(slug);
  if (!cs) notFound(); // the root not-found page supplies the title

  const { project } = cs;
  const canonical = `/projects/${projectSlug(project)}`;
  const description = project.shortDescription || `${project.name}, a project by Sandesh Lawhale.`;
  return {
    title: `${project.name} · Case study`,
    description,
    alternates: { canonical },
    openGraph: { type: "article", title: `${project.name} · Case study`, description, url: canonical },
    twitter: { card: "summary_large_image", title: project.name, description },
  };
}

/** Vertical padding shared by every block on a case study page */
const SECTION_Y = "py-[clamp(32px,4.5vw,64px)]";

/**
 * One labelled block: mono label on the left, content on the right at the reading width
 * (68 characters of the 17px body text), so the overview, gallery and quote all line up.
 */
function Chapter({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <section className={`grid gap-4 border-t border-line md:grid-cols-[minmax(0,3fr)_minmax(0,7fr)] md:gap-6 ${SECTION_Y}`}>
      <h2 className="label-mono self-start text-mutedText md:sticky md:top-24">{label}</h2>
      <Fadeup>
        <div className="max-w-[68ch] text-[17px]">{children}</div>
      </Fadeup>
    </section>
  );
}

export default async function CaseStudyPage({ params }: Props) {
  const { slug } = await params;
  const cs = await getCaseStudy(slug);
  if (!cs) notFound();
  // Opened by its name-based address while a short slug is saved: go to the short one
  if (projectSlug(cs.project) !== slug) permanentRedirect(`/projects/${projectSlug(cs.project)}`);

  const { project, index, total, next, testimonial } = cs;
  const q = project.quickInfo;

  // Role is left out on purpose: it read the same on every project. Team only shows for team work.
  const facts: [string, string | undefined][] = [
    ["Year", q.date],
    ["Type", project.category],
    ["Status", q.status],
    ["Client", q.company],
    ["Team", q.team && q.team !== "Solo" ? q.team : undefined],
  ];

  type Cell = { label: string; value: React.ReactNode; wide?: boolean };
  const row: Cell[] = facts.filter(([, v]) => v).map(([label, v]) => ({ label, value: v }));
  if (project.techStack.length > 0) {
    row.push({
      label: "Stack",
      wide: true,
      value: (
        <ul className="flex flex-wrap gap-1.5 normal-case tracking-normal" aria-label="Technologies">
          {project.techStack.map((t) => (
            <li key={t} className="rounded-md border border-line px-[9px] py-[5px] font-mono text-[11.5px] leading-none text-mutedText">
              {t}
            </li>
          ))}
        </ul>
      ),
    });
  }

  const links = [
    project.links.live && { label: "Live", url: project.links.live },
    project.links.github && { label: "Code", url: project.links.github },
    ...(project.links.other || []).filter((l) => l.url).map((l) => ({ label: l.label || "Link", url: l.url })),
  ].filter(Boolean) as { label: string; url: string }[];
  if (links.length > 0) {
    row.push({
      label: "Links",
      value: (
        <span className="flex flex-wrap items-center gap-x-2">
          {links.map((l, i) => (
            <span key={l.url} className="inline-flex items-center gap-x-2">
              {i > 0 && <span aria-hidden className="text-mutedText">·</span>}
              <a
                href={l.url}
                target="_blank"
                rel="noopener noreferrer"
                className="-my-2 inline-flex items-center gap-1 py-2 underline-offset-4 transition-colors hover:text-signal hover:underline"
              >
                {l.label}
                <span aria-hidden>↗</span>
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </span>
          ))}
        </span>
      ),
    });
  }

  // One Overview, written and split up however you like in the admin panel's description
  const chapters: [string, string | undefined][] = [["Overview", project.description]];

  return (
    <>
      <PageReady />
      <article className="w-full">
        {/* Only what the animated header needs is sent to the browser */}
        <CaseHero
          project={{ name: project.name, shortDescription: project.shortDescription, image: project.image }}
          index={index}
          total={total}
        />

        <div className="px-gutter w-full">
          {/* One row of facts, stack and links (as in the prototype); the Overview's top rule closes it */}
          <Fadeup>
            <dl
              className="label-mono mt-[clamp(24px,3vw,32px)] grid grid-cols-2 gap-x-5 gap-y-6 border-t border-line py-[22px] md:grid-cols-[var(--cols)]"
              style={{ "--cols": row.map((c) => (c.wide ? "minmax(0,2fr)" : "minmax(0,1fr)")).join(" ") } as React.CSSProperties}
            >
              {row.map((c) => (
                <div key={c.label} className={c.wide ? "col-span-2 md:col-span-1" : undefined}>
                  <dt className="text-mutedText">{c.label}</dt>
                  <dd className="mt-1.5 text-ink">{c.value}</dd>
                </div>
              ))}
            </dl>
          </Fadeup>

          {/* The story */}
          {chapters
            .filter(([, html]) => hasText(html))
            .map(([label, html]) => (
              <Chapter key={label} label={label}>
                <RichText html={html!} className="text-mutedText" />
              </Chapter>
            ))}

          {project.gallery && project.gallery.length > 0 && (
            <Chapter label="Gallery">
              <GallerySlider images={project.gallery} name={project.name} />
            </Chapter>
          )}

          {testimonial && (
            <Chapter label="What the client says">
              <Quote testimonial={testimonial} />
            </Chapter>
          )}
        </div>

        {next && <NextProject project={next} />}

        <div className="px-gutter w-full">
          <Footer />
        </div>
      </article>
    </>
  );
}
