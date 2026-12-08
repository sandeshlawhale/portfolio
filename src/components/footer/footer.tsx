import Link from "next/link";
import { MyData, SectionLinks } from "@/constants/data";
import { cn } from "@/lib/utils";

// Every column and every row shares one rhythm: same gap, same line height
const COLUMN = "flex flex-col gap-2";

// The home page sections the footer points to (the Lab stays a home page discovery)
const PAGES = SectionLinks.filter((l) => l.id !== "lab");
const ITEM = "w-fit leading-6 transition-colors hover:text-signal";

/** Site footer, four columns spread edge to edge: the SL° mark and copyright · social · sections · back to top. */
const Footer = ({ className }: { className?: string }) => {
  return (
    <footer
      className={cn(
        "label-mono mt-24 grid w-full grid-cols-2 gap-x-5 gap-y-8 border-t border-line pb-10 pt-5 md:flex md:justify-between",
        className
      )}
    >
      {/* The same mark as the top bar */}
      <div className={COLUMN}>
        <span className="font-display text-xl font-extrabold normal-case leading-6 tracking-[-0.02em]" aria-hidden>
          SL°
        </span>
        <span className="leading-6 text-mutedText">
          © {new Date().getFullYear()} {MyData.name}
        </span>
      </div>

      <nav aria-label="Social" className={COLUMN}>
        {MyData.socials.map((s) => (
          <a key={s.title} href={s.href} target="_blank" rel="noopener noreferrer" className={ITEM}>
            {s.title} ↗
          </a>
        ))}
      </nav>

      <nav aria-label="Footer" className={COLUMN}>
        {PAGES.map((l) => (
          <Link key={l.id} href={`/#${l.id}`} className={ITEM}>
            {l.title}
          </Link>
        ))}
      </nav>

      <div className={COLUMN}>
        <a href="#content" className={ITEM}>
          Back to top ↑
        </a>
      </div>
    </footer>
  );
};

export default Footer;
