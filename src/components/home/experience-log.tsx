import Image from "next/image";
import type { Work } from "@/types";
import Fadeup from "@/components/ui/fadeup";
import StackBadge from "@/components/ui/stack-badge";
import { getTechIcon } from "@/utils/tech-icon";
import SectionHead from "./section-head";

const isCurrent = (status: string) => ["working", "ongoing", "current"].includes(status?.toLowerCase());
const looksLikeHtml = (s: string) => /<(p|h\d|ul|ol|li)[\s>]/.test(s);

/** Work history as log rows: when and where · role and what I did · tools. */
export default function ExperienceLog({ works }: { works: Work[] }) {
  if (works.length === 0) return null;

  return (
    <section id="experience" aria-labelledby="experience-title" className="px-gutter w-full pb-[clamp(80px,12vw,160px)]">
      <SectionHead
        id="experience-title"
        title="Experience"
        meta={`${works.length} ${works.length === 1 ? "role" : "roles"}`}
      />

      {works.map((job, i) => {
        const plain = job.responsibilities.filter((r) => !looksLikeHtml(r));
        const html = job.responsibilities.filter(looksLikeHtml);
        return (
          <Fadeup key={job._id} delay={i * 0.08}>
            <article className="grid gap-4 border-b border-line py-8 md:grid-cols-[minmax(0,2fr)_minmax(0,5fr)_minmax(0,3fr)] md:gap-6">
              <div className="label-mono flex flex-col gap-1 text-mutedText">
                <span>
                  {job.duration.start} – {job.duration.end || "Present"}
                </span>
                <span>
                  {job.location.city} · {job.location.type}
                </span>
              </div>

              <div>
                <div className="flex items-start gap-4">
                  {job.company.logo && (
                    <span className="mt-1 grid size-11 shrink-0 place-items-center overflow-hidden rounded-lg border border-line bg-surface">
                      <Image src={job.company.logo} alt="" width={44} height={44} className="size-full object-contain p-1" />
                    </span>
                  )}
                  <div>
                    <h3
                      className="font-display text-[clamp(22px,2.2vw,30px)] font-semibold leading-tight tracking-[-0.02em]"
                      style={{ fontVariationSettings: '"wdth" 90' }}
                    >
                      {job.role} <span className="text-mutedText">/ {job.company.name}</span>
                    </h3>
                    {job.status && (
                      <span className="label-mono mt-2 inline-flex items-center gap-2 text-mutedText">
                        {isCurrent(job.status) && <span className="live-dot" aria-hidden />}
                        {job.status}
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-5 text-[15px] leading-relaxed text-mutedText">
                  {html.map((r, k) => (
                    // Written in the admin's rich-text editor (trusted content)
                    <div key={k} className="tiptap-rendered-content" dangerouslySetInnerHTML={{ __html: r }} />
                  ))}
                  {plain.length > 0 && (
                    <ul className="flex list-disc flex-col gap-1.5 pl-4">
                      {plain.map((r, k) => (
                        <li key={k}>{r}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              <ul className="flex flex-wrap content-start gap-1.5" aria-label="Tools">
                {job.technologies.map((t) => (
                  <li key={t}>
                    <StackBadge name={t} icon={getTechIcon(t)} width={14} height={14} />
                  </li>
                ))}
              </ul>
            </article>
          </Fadeup>
        );
      })}
    </section>
  );
}
