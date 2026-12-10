"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { toast } from "sonner";
import { Building2, ChevronDown, Pencil, Plus } from "lucide-react";
import { getAllWorks } from "@/utils/api/work";
import { EmptyState, PageHeader, Segmented, Select, SkeletonBlock, StatusPill, buttonClass } from "@/components/admin/kit";
import { cn } from "@/lib/utils";

type Company = { name: string; logo: string; website: string };
type Location = { type: "On-site" | "Remote" | "Hybrid" | string; city: string };
type Duration = { start: string; end: string };
type ExperienceStatus = "Completed" | "Ongoing" | "Working" | string;

export type Experience = {
    _id: string;
    company: Company;
    location: Location;
    duration: Duration;
    role: string;
    status: ExperienceStatus;
    technologies: string[];
    responsibilities: string[];
    createdAt: string;
    updatedAt: string;
    __v: number;
};

type StatusFilter = "All" | "Ongoing" | "Completed" | "Working";
type LocationFilter = "All" | "Remote" | "Hybrid" | "On-site";

const isHtml = (s: string) => /<(p|h\d|ul|ol|li)[\s>]/.test(s);

export default function AdminWorkPage() {
    const [works, setWorks] = useState<Experience[]>([]);
    const [loading, setLoading] = useState(true);
    const [open, setOpen] = useState<string[]>([]);
    const [status, setStatus] = useState<StatusFilter>("All");
    const [location, setLocation] = useState<LocationFilter>("All");

    useEffect(() => {
        getAllWorks()
            .then((data) => data.success && setWorks(data.result))
            .catch(() => toast.error("Couldn't load your work history. Refresh to try again."))
            .finally(() => setLoading(false));
    }, []);

    const toggle = (id: string) => setOpen((ids) => (ids.includes(id) ? ids.filter((i) => i !== id) : [...ids, id]));
    const count = (s: StatusFilter) => (s === "All" ? works.length : works.filter((w) => w.status === s).length);

    const shown = works.filter(
        (w) => (status === "All" || w.status === status) && (location === "All" || w.location.type === location)
    );

    return (
        <>
            <PageHeader
                eyebrow={loading ? "Work" : `${works.length} entries`}
                title="Work"
                description="Jobs and contracts, as they appear in the experience timeline."
            >
                <Link href="/admin/work/add" className={buttonClass("primary")}>
                    <Plus aria-hidden className="size-4" />
                    New entry
                </Link>
            </PageHeader>

            <div className="mb-6 flex flex-wrap items-center gap-2">
                <Segmented
                    label="Status"
                    value={status}
                    onChange={setStatus}
                    options={(["All", "Ongoing", "Working", "Completed"] as const).map((s) => ({ value: s, label: s, count: count(s) }))}
                />
                <div className="w-full sm:w-44">
                    <label htmlFor="work-location" className="sr-only">
                        Work mode
                    </label>
                    <Select
                        id="work-location"
                        value={location}
                        onChange={(e) => setLocation(e.target.value as LocationFilter)}
                        className="min-h-11 rounded-full py-2 text-sm"
                    >
                        <option value="All">Any work mode</option>
                        <option value="Remote">Remote</option>
                        <option value="Hybrid">Hybrid</option>
                        <option value="On-site">On-site</option>
                    </Select>
                </div>
            </div>

            {loading ? (
                <ul className="space-y-3">
                    {[0, 1, 2].map((i) => (
                        <li key={i} className="flex gap-4 rounded-2xl border border-line bg-surface p-4 md:p-5">
                            <SkeletonBlock className="size-12 rounded-xl" />
                            <div className="flex-1 space-y-2">
                                <SkeletonBlock className="h-5 w-1/2" />
                                <SkeletonBlock className="h-4 w-1/3" />
                            </div>
                        </li>
                    ))}
                </ul>
            ) : works.length === 0 ? (
                <EmptyState
                    title="No work entries yet"
                    body="Add a job or contract and it will appear in the timeline."
                    action={
                        <Link href="/admin/work/add" className={buttonClass("primary")}>
                            <Plus aria-hidden className="size-4" />
                            New entry
                        </Link>
                    }
                />
            ) : shown.length === 0 ? (
                <EmptyState title="Nothing matches" body="No entry fits these filters." />
            ) : (
                <ul className="space-y-3">
                    {shown.map((work) => {
                        const expanded = open.includes(work._id);
                        const current = work.status === "Ongoing" || work.status === "Working";
                        const panelId = `work-${work._id}`;
                        return (
                            <li key={work._id} className="overflow-hidden rounded-2xl border border-line bg-surface">
                                <div className="flex items-start gap-1 p-2 md:p-3">
                                    <button
                                        type="button"
                                        aria-expanded={expanded}
                                        aria-controls={panelId}
                                        onClick={() => toggle(work._id)}
                                        className="flex min-w-0 flex-1 items-start gap-4 rounded-xl p-2 text-left transition-colors hover:bg-surface-2 cursor-pointer"
                                    >
                                        <span className="relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-line bg-bg">
                                            {work.company.logo ? (
                                                <Image src={work.company.logo} alt="" fill sizes="48px" className="object-contain p-1.5" />
                                            ) : (
                                                <Building2 aria-hidden className="size-5 text-ink-faint" />
                                            )}
                                        </span>
                                        <span className="min-w-0 flex-1">
                                            <span className="block text-[17px] font-semibold leading-snug text-ink">{work.role}</span>
                                            <span className="mt-0.5 block text-sm text-ink-muted">
                                                {work.company.name}
                                                {work.location.city && ` · ${work.location.city}`}
                                                {work.location.type && ` (${work.location.type})`}
                                            </span>
                                            <span className="mt-2 flex flex-wrap items-center gap-2">
                                                <span className="font-mono text-[13px] text-ink-2">
                                                    {work.duration.start} – {work.duration.end}
                                                </span>
                                                <StatusPill live={current}>{work.status}</StatusPill>
                                            </span>
                                        </span>
                                        <ChevronDown
                                            aria-hidden
                                            className={cn("mt-3 size-5 shrink-0 text-ink-muted transition-transform", expanded && "rotate-180")}
                                        />
                                    </button>
                                    <Link
                                        href={`/admin/work/${work._id}/edit`}
                                        aria-label={`Edit ${work.role} at ${work.company.name}`}
                                        title="Edit"
                                        className="inline-flex size-11 shrink-0 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-surface-2 hover:text-ink"
                                    >
                                        <Pencil aria-hidden className="size-[18px]" />
                                    </Link>
                                </div>

                                {expanded && (
                                    <div id={panelId} className="grid grid-cols-1 gap-6 border-t border-line px-4 py-5 md:grid-cols-3 md:px-6">
                                        <div className="md:col-span-2">
                                            <h3 className="label-mono text-ink-muted">What I did</h3>
                                            <div className="mt-3 space-y-2 text-[15px] leading-relaxed text-ink-2">
                                                {work.responsibilities.map((r, i) =>
                                                    isHtml(r) ? (
                                                        <div key={i} className="tiptap-rendered-content" dangerouslySetInnerHTML={{ __html: r }} />
                                                    ) : (
                                                        <p key={i}>{r}</p>
                                                    )
                                                )}
                                            </div>
                                        </div>
                                        <div>
                                            <h3 className="label-mono text-ink-muted">Tech</h3>
                                            <ul className="mt-3 flex flex-wrap gap-1.5">
                                                {work.technologies.map((t) => (
                                                    <li key={t} className="rounded-full border border-line-2 px-2.5 py-1 text-[13px] text-ink-2">
                                                        {t}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    </div>
                                )}
                            </li>
                        );
                    })}
                </ul>
            )}
        </>
    );
}
