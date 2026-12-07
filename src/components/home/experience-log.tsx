import type { Work } from "@/types";
import Fadeup from "@/components/ui/fadeup";
import SectionHead from "./section-head";

const isCurrent = (status: string) => ["working", "ongoing", "current"].includes(status?.toLowerCase());
const looksLikeHtml = (s: string) => /<(p|h\d|ul|ol|li)[\s>]/.test(s);

/**
 * Work history as log rows: when and where · role and what I did · tools.
 * Kept to type and hairlines: no company logos or tool icons, and only an ongoing
 * role gets a status ("Current"); finished ones speak through their dates.
 */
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
            <article className="grid gap-2 border-b border-line py-7 md:grid-cols-[minmax(0,2fr)_minmax(0,5fr)_minmax(0,3fr)] md:gap-6">
              <p className="label-mono text-mutedText">
                {job.duration.start} – {job.duration.end || "Present"}
                <br />
                {[job.location.city, job.location.type].filter(Boolean).join(" · ")}
              </p>

              <div>
                <h3
                  className="mb-1.5 font-display text-[clamp(22px,2.2vw,28px)] font-semibold leading-tight tracking-[-0.02em]"
                  style={{ fontVariationSettings: '"wdth" 90' }}
                >
                  {job.role} <span className="text-mutedText">/ {job.company.name}</span>
                </h3>
                {isCurrent(job.status) && (
                  <span className="label-mono inline-flex items-center gap-2 text-[11px]">
                    <span className="live-dot" aria-hidden />
                    Current
                  </span>
                )}

                <div className="mt-2.5 text-[15px] leading-relaxed text-mutedText">
                  {html.map((r, k) => (
                    // Written in the admin's rich-text editor (trusted content)
                    <div key={k} className="tiptap-rendered-content" dangerouslySetInnerHTML={{ __html: r }} />
                  ))}
                  {plain.length > 0 && (
                    <ul className="flex list-disc flex-col gap-1 pl-[18px]">
                      {plain.map((r, k) => (
                        <li key={k}>{r}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              <ul className="mt-2 flex flex-wrap content-start gap-1.5 md:mt-0" aria-label="Tools">
                {job.technologies.map((t) => (
                  <li
                    key={t}
                    className="rounded-md border border-line px-[9px] py-[5px] font-mono text-[11.5px] leading-none text-mutedText"
                  >
                    {t}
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
