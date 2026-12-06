import Fadeup from "@/components/ui/fadeup";

/** Huge condensed section title with a hairline rule and a mono meta note on the right. */
export default function SectionHead({
  id,
  title,
  meta,
  as: Heading = "h2",
}: {
  id: string;
  title: string;
  meta?: string;
  as?: "h1" | "h2";
}) {
  return (
    <Fadeup>
      <div className="flex items-end justify-between gap-5 border-b border-line pb-5">
        <Heading
          id={id}
          className="font-display-condensed text-[clamp(40px,6vw,96px)] font-bold uppercase leading-[0.9] tracking-[-0.04em]"
        >
          {title}
        </Heading>
        {meta && <span className="label-mono shrink-0 pb-1 text-mutedText">{meta}</span>}
      </div>
    </Fadeup>
  );
}
