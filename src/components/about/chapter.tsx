import Fadeup from "@/components/ui/fadeup";
import { CHAPTERS, type ChapterId } from "./chapters";

/**
 * One chapter of the About page: a mono line (number, title, when) whose rule draws across as it
 * scrolls in, a big lead line with its last phrase in the signal colour, then the chapter's body.
 */
export default function Chapter({
  id,
  lead,
  accent,
  children,
}: {
  id: ChapterId;
  /** The lead line, up to the coloured part. */
  lead: string;
  /** The end of the lead line, set in the signal colour. */
  accent: string;
  children: React.ReactNode;
}) {
  const c = CHAPTERS.find((ch) => ch.id === id)!;

  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="pb-[clamp(64px,9vw,128px)] last:pb-0"
    >
      <Fadeup duration={0.9}>
        <div className="label-mono relative grid grid-cols-[44px_1fr_auto] items-baseline gap-2 pt-4 text-mutedText">
          <span aria-hidden className="draw-rule absolute inset-x-0 top-0 h-px bg-line" />
          <span className="text-signal">{c.n}</span>
          <h2 id={`${id}-title`} className="text-ink">
            {c.title}
          </h2>
          <span>{c.when}</span>
        </div>
      </Fadeup>

      <Fadeup delay={0.05} duration={0.9}>
        <p
          className="font-display mt-[clamp(24px,3vw,40px)] max-w-[22ch] text-[clamp(28px,3.2vw,48px)] font-medium leading-[1.08] tracking-[-0.02em] text-balance"
          style={{ fontVariationSettings: '"wdth" 92' }}
        >
          {lead} <span className="text-signal">{accent}</span>
        </p>
      </Fadeup>

      {children}
    </section>
  );
}

/** Body text of a chapter: muted, readable measure. */
export function Prose({ children, delay = 0.1 }: { children: React.ReactNode; delay?: number }) {
  return (
    <Fadeup delay={delay} duration={0.9}>
      <div className="mt-7 flex max-w-[60ch] flex-col gap-4 leading-[1.7] text-mutedText [&_a]:font-medium [&_a]:text-ink [&_a]:underline [&_a]:decoration-[var(--field-line)] [&_a]:underline-offset-4 [&_a]:transition-colors [&_a:hover]:decoration-ink">
        {children}
      </div>
    </Fadeup>
  );
}
