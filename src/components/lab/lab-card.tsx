/** A card title that links out: it turns the accent colour and glows on hover, the card itself stays still. */
export const LAB_LINK =
  "rounded-sm transition-[color,text-shadow] duration-300 hover:text-signal hover:[text-shadow:0_0_18px_color-mix(in_srgb,var(--signal)_55%,transparent)] focus-visible:text-signal";

export const LAB_TITLE = "font-display text-[26px] font-semibold leading-tight tracking-[-0.02em]";

/** The title and one-line description at the foot of every Lab card. With `href`, only the title is a link. */
export function LabCopy({ title, text, href }: { title: string; text: React.ReactNode; href?: string }) {
  return (
    <div>
      <h3 className={LAB_TITLE}>
        {href ? (
          <a href={href} target="_blank" rel="noopener noreferrer" className={LAB_LINK}>
            {title}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        ) : (
          title
        )}
      </h3>
      <p className="mt-1.5 text-[15px] leading-relaxed text-mutedText">{text}</p>
    </div>
  );
}
