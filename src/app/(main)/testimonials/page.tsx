import PageReady from "@/components/home/page-ready";
import PageHead from "@/components/page/page-head";
import Fadeup from "@/components/ui/fadeup";
import Footer from "@/components/footer/footer";
import ReviewForm from "@/components/testimonials/review-form";
import ReviewWall from "@/components/testimonials/review-wall";
import { getTestimonials } from "@/lib/data";

// Approved reviews show up within a minute of being approved in the admin panel
export const revalidate = 60;

const FACTS: { lead: string; rest: string }[] = [
  { lead: "Name, email and review", rest: "are all I need. Everything else is optional." },
  { lead: "Your email stays with me.", rest: "It never shows on the site." },
  { lead: "I read every review", rest: "before it goes up on the wall below." },
];

/**
 * Testimonials: a short note on what to expect and the review form (with a live preview of the
 * card), then the wall of approved reviews, featured first. On phones they stack in that order.
 */
export default async function TestimonialsPage() {
  const reviews = await getTestimonials(100);
  const n = reviews.length;

  return (
    <>
      <PageReady />
      <div className="w-full">
        <PageHead
          title="Kind words"
          accent="words"
          kicker="Testimonials"
          meta={
            <a
              href={n ? "#wall" : "#review-title"}
              data-no-transition
              className="inline-flex min-h-11 items-center transition-colors hover:text-signal"
            >
              {n ? `${n} review${n > 1 ? "s" : ""} so far ↓` : "Be the first ↓"}
            </a>
          }
          intro="Worked with me on something? Tell me how it went. A few honest lines are plenty."
        />

        <div className="px-gutter grid w-full gap-x-[clamp(40px,6vw,120px)] gap-y-10 pt-[clamp(48px,7vw,104px)] min-[900px]:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]">
          <aside aria-label="Before you start" className="min-[900px]:sticky min-[900px]:top-24 min-[900px]:self-start">
            <Fadeup delay={0.1}>
              <p className="label-mono mb-[18px] text-mutedText">Before you start</p>
              <ul className="border-t border-line">
                {FACTS.map((f, i) => (
                  <li
                    key={f.lead}
                    className="grid grid-cols-[28px_1fr] gap-2 border-b border-line py-3.5 text-base text-mutedText"
                  >
                    <span aria-hidden className="pt-[3px] font-mono text-xs text-signal">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span>
                      <span className="font-medium text-ink">{f.lead}</span> {f.rest}
                    </span>
                  </li>
                ))}
              </ul>
            </Fadeup>
          </aside>

          <section aria-labelledby="review-title">
            <Fadeup delay={0.15}>
              <ReviewForm />
            </Fadeup>
          </section>
        </div>

        <ReviewWall reviews={reviews} />

        <div className="px-gutter w-full">
          <Footer className="mt-[clamp(96px,12vw,160px)]" />
        </div>
      </div>
    </>
  );
}
