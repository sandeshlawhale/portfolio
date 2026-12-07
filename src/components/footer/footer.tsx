import Link from "next/link";
import { MyData, NavLinks } from "@/constants/data";
import LocalTime from "@/components/home/local-time";
import { cn } from "@/lib/utils";

/** Site footer: local time · social · pages · credits. */
const Footer = ({ className }: { className?: string }) => {
  return (
    <footer
      className={cn(
        "label-mono mt-24 grid w-full grid-cols-2 gap-x-5 gap-y-8 border-t border-line pb-10 pt-5 md:grid-cols-4",
        className
      )}
    >
      <div className="flex flex-col gap-1">
        <span className="text-mutedText">Local time</span>
        <LocalTime />
      </div>

      <nav aria-label="Social" className="flex flex-col gap-1">
        <span className="text-mutedText">Social</span>
        {MyData.socials.map((s) => (
          <a key={s.title} href={s.href} target="_blank" rel="noopener noreferrer" className="w-fit py-0.5 hover:text-signal">
            {s.title} ↗
          </a>
        ))}
      </nav>

      <nav aria-label="Footer" className="flex flex-col gap-1">
        <span className="text-mutedText">Site</span>
        {NavLinks.map((l) => (
          <Link key={l.href} href={l.href} className="w-fit py-0.5 hover:text-signal">
            {l.title}
          </Link>
        ))}
      </nav>

      <div className="flex flex-col gap-1">
        <span className="text-mutedText">© {new Date().getFullYear()} {MyData.name}</span>
        <span className="normal-case tracking-normal text-mutedText">Inspired by Ultra &amp; ramxcodes</span>
        <a href="#content" className="w-fit py-0.5 hover:text-signal">
          Back to top ↑
        </a>
      </div>
    </footer>
  );
};

export default Footer;
