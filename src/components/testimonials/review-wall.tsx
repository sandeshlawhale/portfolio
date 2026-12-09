import type { Testimonial } from "@/types";
import Fadeup from "@/components/ui/fadeup";
import Quote from "@/components/case-study/quote";

/**
 * The wall of approved reviews (featured first, as they come from the database).
 * One or two reviews get fewer, wider columns so they don't sit in a narrow third of the page.
 */
export default function ReviewWall({ reviews }: { reviews: Testimonial[] }) {
  const n = reviews.length;
  const columns = n === 1 ? "max-w-[760px]" : n === 2 ? "md:columns-2" : "md:columns-2 xl:columns-3";

  return (
    <section id="wall" aria-labelledby="wall-title" className="px-gutter w-full scroll-mt-24 pt-[clamp(96px,12vw,160px)]">
      <div className="flex items-baseline justify-between gap-4 border-t border-line pt-5">
        <h2
          id="wall-title"
          className="font-display-condensed text-[clamp(40px,6vw,96px)] font-bold uppercase leading-[0.9]"
        >
          What people said
        </h2>
        <span className="label-mono shrink-0 text-mutedText">{n ? `${n} review${n > 1 ? "s" : ""}` : "None yet"}</span>
      </div>

      {n ? (
        <div className={`mt-[clamp(32px,4vw,56px)] gap-6 ${columns}`}>
          {reviews.map((r, i) => (
            <div key={r._id} className="mb-6 break-inside-avoid">
              <Fadeup delay={Math.min(i, 5) * 0.06}>
                <div className="rounded-[20px] border border-line p-[clamp(24px,2.4vw,36px)]">
                  <Quote testimonial={r} size="md" />
                </div>
              </Fadeup>
            </div>
          ))}
        </div>
      ) : (
        <p
          className="mt-[clamp(32px,4vw,56px)] rounded-[20px] border border-dashed border-[var(--line-2)] p-[clamp(32px,5vw,64px)] font-display text-[clamp(22px,2.2vw,32px)] leading-tight text-mutedText"
          style={{ fontVariationSettings: '"wdth" 90' }}
        >
          Nothing up here yet.{" "}
          <a
            href="#review-title"
            data-no-transition
            className="text-ink underline decoration-signal underline-offset-[5px]"
          >
            Yours could be the first.
          </a>
        </p>
      )}
    </section>
  );
}
