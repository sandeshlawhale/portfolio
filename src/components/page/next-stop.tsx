import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Fadeup from "@/components/ui/fadeup";

/**
 * The end of an inner page: a mono line, then a link in huge condensed type to the next page.
 * On hover the words roll up to an orange copy and the arrow turns to point up-right.
 */
export default function NextStop({
  href,
  label,
  title,
  note,
}: {
  href: string;
  /** Right of the mono line: where the link goes, e.g. "Contact". */
  label: string;
  title: string;
  note?: string;
}) {
  return (
    <section aria-label="Next stop" className="mt-[clamp(96px,12vw,160px)] border-t border-line pt-5">
      <Fadeup duration={0.9}>
        <div className="label-mono flex justify-between text-mutedText">
          <span>Next stop</span>
          <span>{label}</span>
        </div>
        <Link href={href} className="group/next mt-[clamp(24px,4vw,48px)] flex items-center justify-between gap-6">
          <span className="font-display-condensed text-[clamp(56px,11vw,210px)] font-bold uppercase leading-[0.86]">
            <span className="inline-block h-[0.92em] overflow-hidden align-top">
              <span className="block transition-transform duration-700 ease-out-expo group-hover/next:-translate-y-full">
                {title}
              </span>
              <span
                aria-hidden
                className="block text-signal transition-transform duration-700 ease-out-expo group-hover/next:-translate-y-full"
              >
                {title}
              </span>
            </span>
          </span>
          <span
            aria-hidden
            className="grid aspect-square w-[clamp(64px,9vw,140px)] shrink-0 place-items-center rounded-full bg-signal text-on-signal transition-transform duration-700 ease-out-expo group-hover/next:-rotate-45"
          >
            <ArrowRight className="size-[36%]" strokeWidth={2} />
          </span>
        </Link>
        {note && (
          <p className="mt-5 max-w-[44ch] text-[clamp(17px,1.5vw,20px)] text-mutedText">{note}</p>
        )}
      </Fadeup>
    </section>
  );
}
