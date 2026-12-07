/** The title and one-line description at the foot of every Lab card. */
export function LabCopy({ title, text }: { title: string; text: React.ReactNode }) {
  return (
    <div>
      <h3 className="font-display text-[26px] font-semibold leading-tight tracking-[-0.02em]">{title}</h3>
      <p className="mt-1.5 text-[15px] leading-relaxed text-mutedText">{text}</p>
    </div>
  );
}
