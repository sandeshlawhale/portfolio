import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Project } from "@/types";
import { projectSlug } from "@/utils/slug";

/** Full-width link to the next case study; its screenshot slides in on hover. Only clipped sideways, so its shadow can spill past the top and bottom. */
export default function NextProject({ project }: { project: Project }) {
  const cover = typeof project.image === "string" ? project.image : "";
  return (
    <Link
      href={`/projects/${projectSlug(project)}`}
      className="group/next relative block w-full overflow-x-clip border-t border-line px-gutter py-[clamp(40px,6vw,88px)]"
    >
      <span className="label-mono text-mutedText">Next project</span>
      <span className="mt-4 flex items-end justify-between gap-6">
        <span className="font-display-condensed relative z-10 text-[clamp(48px,9vw,168px)] font-bold uppercase leading-[0.86] transition-colors duration-500 group-hover/next:text-signal">
          {project.name}
        </span>
        <span
          aria-hidden
          className="relative z-10 mb-2 grid size-14 shrink-0 place-items-center rounded-full border border-line transition duration-500 ease-out-expo group-hover/next:-rotate-45 group-hover/next:border-transparent group-hover/next:bg-signal group-hover/next:text-on-signal md:size-20"
        >
          <ArrowRight className="size-5 md:size-6" />
        </span>
      </span>
      {cover && (
        <span
          aria-hidden
          className="pointer-events-none absolute right-[12%] top-1/2 hidden aspect-[16/10] w-[min(30vw,420px)] -translate-y-1/2 translate-x-8 rotate-3 overflow-hidden rounded-xl opacity-0 shadow-[0_30px_80px_rgba(0,0,0,0.35)] transition duration-700 ease-out-expo group-hover/next:translate-x-0 group-hover/next:rotate-0 group-hover/next:opacity-100 [@media(hover:hover)]:md:block"
        >
          <Image src={cover} alt="" fill sizes="420px" className="object-cover object-top" />
        </span>
      )}
    </Link>
  );
}
