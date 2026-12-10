"use client";

import { useEffect, useState } from "react";
import NextImage from "next/image";
import Link from "next/link";
import { toast } from "sonner";
import { ArrowUpRight, ImageOff, Plus, Star } from "lucide-react";
import { getAllProjects } from "@/utils/api/projects";
import { Project } from "@/types";
import { EmptyState, FilterChip, PageHeader, Segmented, SkeletonBlock, StatusPill, buttonClass } from "@/components/admin/kit";

type Filter = "all" | "live" | "draft";

export default function AdminProjectsPage() {
    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<Filter>("all");
    const [featuredOnly, setFeaturedOnly] = useState(false);

    useEffect(() => {
        getAllProjects({})
            .then((data) => data.success && setProjects(data.result))
            .catch(() => toast.error("Couldn't load the projects. Refresh to try again."))
            .finally(() => setLoading(false));
    }, []);

    const drafts = projects.filter((p) => p.draft).length;
    const shown = projects.filter((p) => {
        if (filter === "draft" && !p.draft) return false;
        if (filter === "live" && p.draft) return false;
        if (featuredOnly && !p.featured) return false;
        return true;
    });

    return (
        <>
            <PageHeader
                eyebrow={loading ? "Projects" : `${projects.length} projects`}
                title="Projects"
                description="Everything on the Work page and each project's own case study."
            >
                <Link href="/admin/projects/add" className={buttonClass("primary")}>
                    <Plus aria-hidden className="size-4" />
                    New project
                </Link>
            </PageHeader>

            <div className="mb-6 flex flex-wrap items-center gap-2">
                <Segmented
                    label="Show"
                    value={filter}
                    onChange={setFilter}
                    options={[
                        { value: "all", label: "All", count: projects.length },
                        { value: "live", label: "Published", count: projects.length - drafts },
                        { value: "draft", label: "Drafts", count: drafts },
                    ]}
                />
                <FilterChip on={featuredOnly} onChange={setFeaturedOnly}>
                    <Star aria-hidden className="size-4" />
                    Featured
                </FilterChip>
            </div>

            {loading ? (
                <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3">
                    {[0, 1, 2].map((i) => (
                        <li key={i} className="flex gap-4 rounded-2xl border border-line bg-surface p-3 sm:flex-col sm:p-0">
                            <SkeletonBlock className="aspect-[4/3] w-24 shrink-0 sm:aspect-[2/1] sm:w-full sm:rounded-b-none" />
                            <div className="flex-1 space-y-3 py-1 sm:p-5">
                                <SkeletonBlock className="h-4 w-1/3" />
                                <SkeletonBlock className="h-5 w-2/3" />
                                <SkeletonBlock className="hidden h-4 w-full sm:block" />
                            </div>
                        </li>
                    ))}
                </ul>
            ) : projects.length === 0 ? (
                <EmptyState
                    title="No projects yet"
                    body="Add the first one and it will show on the Work page."
                    action={
                        <Link href="/admin/projects/add" className={buttonClass("primary")}>
                            <Plus aria-hidden className="size-4" />
                            New project
                        </Link>
                    }
                />
            ) : shown.length === 0 ? (
                <EmptyState title="Nothing matches" body="No project fits these filters." />
            ) : (
                <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3">
                    {shown.map((project) => {
                        // Older records used different field names
                        const old = project as unknown as { timeline?: string; gitlink?: string; demoLink?: string; techstack?: string[] };
                        const year = project.quickInfo?.date || old.timeline || "";
                        const live = project.links?.live || old.demoLink || "";
                        const github = project.links?.github || old.gitlink || "";
                        const tech = project.techStack || old.techstack || [];
                        const image = typeof project.image === "string" ? project.image : "";
                        const summary =
                            project.shortDescription ||
                            (Array.isArray(project.description) ? project.description[0] || "" : project.description || "").replace(/<[^>]*>/g, "");

                        return (
                            <li
                                key={project._id}
                                // Phones: a compact row with a thumbnail. Larger screens: a card with the cover on top.
                                className="group relative flex gap-4 rounded-2xl border border-line bg-surface p-3 transition-colors hover:border-line-2 hover:bg-surface-2 sm:flex-col sm:gap-0 sm:overflow-hidden sm:p-0"
                            >
                                <div className="relative aspect-[4/3] w-24 shrink-0 overflow-hidden rounded-xl bg-surface-3 sm:aspect-[2/1] sm:w-full sm:rounded-none">
                                    {image ? (
                                        <NextImage
                                            src={image}
                                            alt=""
                                            fill
                                            sizes="(min-width: 1280px) 33vw, (min-width: 640px) 50vw, 96px"
                                            className="object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
                                        />
                                    ) : (
                                        <div className="flex h-full items-center justify-center text-ink-faint">
                                            <ImageOff aria-hidden className="size-5" />
                                        </div>
                                    )}
                                </div>

                                <div className="flex min-w-0 flex-1 flex-col sm:p-5">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <StatusPill live={!project.draft}>{project.draft ? "Draft" : "Published"}</StatusPill>
                                        {project.featured && (
                                            <span className="inline-flex items-center gap-1 text-[13px] text-ink-muted">
                                                <Star aria-hidden className="size-3.5 fill-current" />
                                                Featured
                                            </span>
                                        )}
                                    </div>

                                    <h2 title={project.name} className="mt-2 text-[17px] font-semibold leading-snug text-ink sm:truncate sm:text-lg">
                                        {/* The title link covers the whole card; the outside links sit above it */}
                                        <Link
                                            href={`/admin/projects/${project._id}/edit`}
                                            className="after:absolute after:inset-0 after:rounded-2xl after:content-[''] focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-signal"
                                        >
                                            {project.name}
                                        </Link>
                                    </h2>
                                    <p className="mt-0.5 text-sm text-ink-muted">
                                        {[year, project.category].filter(Boolean).join(" · ")}
                                    </p>

                                    {summary && <p className="mt-3 hidden min-h-[3.25em] text-[15px] leading-relaxed text-ink-2 sm:line-clamp-2">{summary}</p>}

                                    {tech.length > 0 && (
                                        <ul className="mt-4 hidden gap-1.5 overflow-hidden sm:flex">
                                            {tech.slice(0, 3).map((t) => (
                                                <li key={t} className="shrink-0 whitespace-nowrap rounded-full border border-line-2 px-2.5 py-1 text-[13px] text-ink-muted">
                                                    {t}
                                                </li>
                                            ))}
                                            {tech.length > 3 && <li className="shrink-0 px-1 py-1 text-[13px] text-ink-muted">+{tech.length - 3}</li>}
                                        </ul>
                                    )}

                                    {(live || github) && (
                                        <div className="relative z-10 mt-auto hidden gap-1 pt-4 sm:flex">
                                            {live && (
                                                <a href={live} target="_blank" rel="noreferrer" className={buttonClass("ghost", "-ml-3 min-h-10 px-3 text-sm")}>
                                                    Live site <ArrowUpRight aria-hidden className="size-3.5" />
                                                </a>
                                            )}
                                            {github && (
                                                <a href={github} target="_blank" rel="noreferrer" className={buttonClass("ghost", "min-h-10 px-3 text-sm")}>
                                                    GitHub <ArrowUpRight aria-hidden className="size-3.5" />
                                                </a>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </li>
                        );
                    })}
                </ul>
            )}
        </>
    );
}
