import Image from "next/image";
import type { Testimonial } from "@/types";

/** One testimonial set as a large pull quote. */
export default function Quote({ testimonial, size = "lg" }: { testimonial: Testimonial; size?: "lg" | "md" }) {
  const who = [testimonial.role, testimonial.company].filter(Boolean).join(", ");
  return (
    <figure className="flex h-full flex-col justify-between gap-8">
      <blockquote
        className={`font-display font-medium leading-[1.18] tracking-[-0.02em] text-pretty ${
          size === "lg" ? "text-[clamp(26px,3.2vw,48px)]" : "text-[clamp(20px,1.8vw,26px)]"
        }`}
        style={{ fontVariationSettings: '"wdth" 92' }}
      >
        <span className="text-signal" aria-hidden>
          &ldquo;
        </span>
        {testimonial.message}
        <span className="text-signal" aria-hidden>
          &rdquo;
        </span>
      </blockquote>
      <figcaption className="flex items-center gap-3">
        {testimonial.image ? (
          <Image
            src={testimonial.image}
            alt=""
            width={44}
            height={44}
            className="size-11 rounded-full object-cover grayscale"
          />
        ) : (
          <span
            aria-hidden
            className="grid size-11 place-items-center rounded-full border border-line bg-surface font-display text-sm font-semibold"
          >
            {testimonial.name.charAt(0)}
          </span>
        )}
        <span className="flex flex-col">
          {testimonial.linkedinUrl ? (
            <a
              href={testimonial.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium underline-offset-4 hover:text-signal hover:underline"
            >
              {testimonial.name}
            </a>
          ) : (
            <span className="font-medium">{testimonial.name}</span>
          )}
          {who && <span className="label-mono mt-0.5 text-mutedText">{who}</span>}
        </span>
      </figcaption>
    </figure>
  );
}
