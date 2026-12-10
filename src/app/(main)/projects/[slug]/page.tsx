import type { Metadata } from "next";
import Image from "next/image";
import { notFound, permanentRedirect } from "next/navigation";
import { ArrowUpRight } from "lucide-react";

import { getCaseStudy, getPublishedProjects } from "@/lib/data";
import { projectSlug } from "@/utils/slug";
import { getTechIcon } from "@/utils/tech-icon";
import StackBadge from "@/components/ui/stack-badge";
import Fadeup from "@/components/ui/fadeup";
import Footer from "@/components/footer/footer";
import PageReady from "@/components/home/page-ready";
import CaseHero from "@/components/case-study/case-hero";
import RichText, { hasText } from "@/components/case-study/rich-text";
import Quote from "@/components/case-study/quote";
import NextProject from "@/components/case-study/next-project";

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

/** One labelled block of the story: mono label on the left, prose on the right. */
function Chapter({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-4 border-t border-line py-[clamp(40px,6vw,88px)] md:grid-cols-[minmax(0,3fr)_minmax(0,7fr)] md:gap-6">
      <h2 className="label-mono self-start text-mutedText md:sticky md:top-24">{label}</h2>
      <Fadeup>{children}</Fadeup>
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

  const links = [
    project.links.live && { label: "Live site", url: project.links.live },
    project.links.github && { label: "Source code", url: project.links.github },
    ...(project.links.other || []).filter((l) => l.url).map((l) => ({ label: l.label || "Link", url: l.url })),
  ].filter(Boolean) as { label: string; url: string }[];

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
          {/* Facts, stack and links */}
          <Fadeup>
            <div className="grid gap-y-8 pt-[clamp(32px,5vw,64px)] pb-[clamp(40px,6vw,88px)] md:grid-cols-[minmax(0,3fr)_minmax(0,7fr)] md:gap-x-6">
              <dl className="label-mono grid grid-cols-2 content-start gap-x-4 gap-y-5 md:grid-cols-1">
                {facts
                  .filter(([, v]) => v)
                  .map(([k, v]) => (
                    <div key={k}>
                      <dt className="text-mutedText">{k}</dt>
                      <dd className="mt-1 text-[13px] normal-case tracking-normal text-ink">{v}</dd>
                    </div>
                  ))}
              </dl>

              <div className="flex flex-col gap-8">
                {project.techStack.length > 0 && (
                  <div>
                    <p className="label-mono mb-3 text-mutedText">Stack</p>
                    <ul className="flex flex-wrap gap-1.5" aria-label="Technologies">
                      {project.techStack.map((t) => (
                        <li key={t}>
                          <StackBadge name={t} icon={getTechIcon(t)} width={14} height={14} />
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {links.length > 0 && (
                  <ul className="flex flex-wrap gap-2" aria-label="Project links">
                    {links.map((l, i) => (
                      <li key={l.url}>
                        <a
                          href={l.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm transition ${
                            i === 0
                              ? "bg-signal font-medium text-on-signal hover:brightness-110"
                              : "border border-line hover:border-ink"
                          }`}
                        >
                          {l.label} <ArrowUpRight className="size-4" aria-hidden />
                          <span className="sr-only">(opens in a new tab)</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </Fadeup>

          {/* The story */}
          {chapters
            .filter(([, html]) => hasText(html))
            .map(([label, html]) => (
              <Chapter key={label} label={label}>
                <RichText html={html!} className="max-w-[68ch] text-[17px] text-mutedText" />
              </Chapter>
            ))}

          {/* Gallery */}
          {project.gallery && project.gallery.length > 0 && (
            <section aria-label="Gallery" className="grid gap-3 border-t border-line py-[clamp(40px,6vw,88px)] md:grid-cols-2 md:gap-4">
              {project.gallery.map((src, i) => (
                <Fadeup key={src} delay={(i % 2) * 0.08}>
                  <figure
                    className={`relative overflow-hidden rounded-[clamp(10px,1.2vw,16px)] bg-surface ${
                      i === 0 ? "aspect-[16/9] md:col-span-2" : "aspect-[4/3]"
                    }`}
                  >
                    <Image
                      src={src}
                      alt={`${project.name}, image ${i + 1}`}
                      fill
                      sizes={i === 0 ? "100vw" : "(min-width: 768px) 50vw, 100vw"}
                      className="object-cover object-top"
                    />
                  </figure>
                </Fadeup>
              ))}
            </section>
          )}

          {/* Testimonial */}
          {testimonial && (
            <section aria-label="What the client said" className="border-t border-line py-[clamp(56px,8vw,120px)]">
              <Fadeup>
                <div className="max-w-[920px] md:ml-[30%]">
                  <Quote testimonial={testimonial} />
                </div>
              </Fadeup>
            </section>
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
