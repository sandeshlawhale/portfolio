import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Testimonial } from "@/types";
import Fadeup from "@/components/ui/fadeup";
import Quote from "@/components/case-study/quote";
import SectionHead from "./section-head";

/** Approved testimonials: one large quote, or a row of up to three. Hidden when there are none. */
export default function TestimonialsSection({ testimonials }: { testimonials: Testimonial[] }) {
  if (testimonials.length === 0) return null;
  const single = testimonials.length === 1;

  return (
    <section
      id="kind-words"
      aria-labelledby="kind-words-title"
      className="px-gutter w-full pb-[clamp(80px,12vw,160px)]"
    >
      <SectionHead id="kind-words-title" title="Kind words" meta="From people I've built with" />

      <div className={`pt-10 ${single ? "" : "grid gap-10 md:grid-cols-2 lg:grid-cols-3 lg:gap-6"}`}>
        {testimonials.map((t, i) => (
          <Fadeup key={t._id} delay={i * 0.08}>
            <div className={single ? "max-w-[920px] md:ml-[30%]" : "h-full border-t border-line pt-6"}>
              <Quote testimonial={t} size={single ? "lg" : "md"} />
            </div>
          </Fadeup>
        ))}
      </div>

      <Fadeup>
        <Link
          href="/testimonials"
          className={`mt-10 inline-flex h-11 items-center gap-2 rounded-full border border-line px-5 text-sm transition-colors hover:border-ink ${
            single ? "md:ml-[30%]" : ""
          }`}
        >
          Worked with me? Leave a note <ArrowRight className="size-4" aria-hidden />
        </Link>
      </Fadeup>
    </section>
  );
}
