"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ArrowRight, ChevronRight, Plus } from "lucide-react";
import { getAnalyticsStats } from "@/utils/api/analytics";
import { getAllProjects } from "@/utils/api/projects";
import { getAllWorks } from "@/utils/api/work";
import { getAllTestimonialsAdmin } from "@/utils/api/testimonials";
import { useAppContext } from "@/context/AppContext";
import { Project } from "@/types";
import { PageHeader, Panel, Segmented, SkeletonBlock, formatDay } from "@/components/admin/kit";
import { cn } from "@/lib/utils";

type CountById = { _id: string; count: number };
type TimeSeriesItem = { _id: { date: string; category: string }; count: number };
type AnalyticsResponse = {
    categoryViews: CountById[];
    interactions: CountById[];
    devices: CountById[];
    timeSeries: TimeSeriesItem[];
    uniqueVisitors?: number;
};

type WorkItem = { _id: string; role: string; status: string; company: { name: string }; updatedAt?: string; createdAt?: string };
type ReviewItem = { _id: string; name: string; isActive: boolean; createdAt: string };

type Range = "7" | "30" | "90";

// Stable empty lists while content loads, so the memos below don't rerun every render
const NO_PROJECTS: Project[] = [];
const NO_WORKS: WorkItem[] = [];
const NO_REVIEWS: ReviewItem[] = [];

// Analytics stores a category per page; these are the names people know them by
const PAGE_NAMES: Record<string, string> = {
    home: "Home",
    projects: "Projects list",
    individual_project: "Project pages",
    resume: "Résumé",
    contact: "Contact",
    other: "Other pages",
};

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

function timeAgo(iso: string) {
    const diff = (new Date(iso).getTime() - Date.now()) / 1000;
    const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
    const steps: [number, Intl.RelativeTimeFormatUnit][] = [
        [60, "second"],
        [60, "minute"],
        [24, "hour"],
        [7, "day"],
        [4.35, "week"],
        [12, "month"],
        [Infinity, "year"],
    ];
    let value = diff;
    for (const [size, unit] of steps) {
        if (Math.abs(value) < size) return rtf.format(Math.round(value), unit);
        value /= size;
    }
    return "";
}

// Every day in the range, oldest first, as UTC dates to match the database's grouping
function lastDays(days: number) {
    const out: string[] = [];
    const now = new Date();
    for (let i = days - 1; i >= 0; i--) {
        const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - i));
        out.push(d.toISOString().slice(0, 10));
    }
    return out;
}

export default function AdminPage() {
    const { setDataLoaded } = useAppContext();
    const [range, setRange] = useState<Range>("7");
    const [stats, setStats] = useState<AnalyticsResponse | null>(null);
    const [statsLoading, setStatsLoading] = useState(true);
    const [content, setContent] = useState<{ projects: Project[]; works: WorkItem[]; reviews: ReviewItem[] } | null>(null);
    const [greeting, setGreeting] = useState("Welcome back");

    useEffect(() => {
        const h = new Date().getHours();
        setGreeting(h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening");
    }, []);

    // Content counts load once; the range only changes the analytics
    useEffect(() => {
        Promise.all([
            getAllProjects().catch(() => ({ result: [] })),
            getAllWorks().catch(() => ({ result: [] })),
            getAllTestimonialsAdmin().catch(() => ({ result: [] })),
        ]).then(([p, w, t]) => {
            setContent({ projects: p.result || [], works: w.result || [], reviews: t.result || [] });
            setDataLoaded(true);
        });
    }, [setDataLoaded]);

    useEffect(() => {
        let live = true;
        setStatsLoading(true);
        getAnalyticsStats(Number(range))
            .then((res) => live && res.success && setStats(res.result))
            .catch(() => live && setStats(null))
            .finally(() => live && setStatsLoading(false));
        return () => {
            live = false;
        };
    }, [range]);

    const days = Number(range);
    const totalViews = stats?.categoryViews?.reduce((sum, c) => sum + c.count, 0) ?? 0;

    const chart = useMemo(() => {
        const totals = new Map<string, number>();
        stats?.timeSeries?.forEach((t) => totals.set(t._id.date, (totals.get(t._id.date) ?? 0) + t.count));
        return lastDays(days).map((date) => ({ date, total: totals.get(date) ?? 0 }));
    }, [stats, days]);
    const chartTotal = chart.reduce((s, d) => s + d.total, 0);

    const pages = [...(stats?.categoryViews ?? [])].sort((a, b) => b.count - a.count);
    const deviceTotal = stats?.devices?.reduce((s, d) => s + d.count, 0) ?? 0;
    const devices = [...(stats?.devices ?? [])]
        .sort((a, b) => b.count - a.count)
        .map((d) => `${d._id ? d._id[0].toUpperCase() + d._id.slice(1) : "Unknown"} ${Math.round((d.count / deviceTotal) * 100)}%`);

    const projects = content?.projects ?? NO_PROJECTS;
    const works = content?.works ?? NO_WORKS;
    const reviews = content?.reviews ?? NO_REVIEWS;
    const drafts = projects.filter((p) => p.draft).length;
    const pending = reviews.filter((r) => !r.isActive).length;
    const current = works.filter((w) => w.status === "Ongoing" || w.status === "Working").length;

    const recent = useMemo(() => {
        const items = [
            ...projects.map((p) => ({
                when: p.updatedAt || p.createdAt || "",
                kind: "Project",
                text: p.name,
                href: `/admin/projects/${p._id}/edit`,
            })),
            ...works.map((w) => ({
                when: w.updatedAt || w.createdAt || "",
                kind: "Work",
                text: `${w.role} · ${w.company?.name ?? ""}`,
                href: `/admin/work/${w._id}/edit`,
            })),
            ...reviews.map((r) => ({
                when: r.createdAt,
                kind: "Review",
                text: `New review from ${r.name}`,
                href: "/admin/testimonials",
            })),
        ];
        return items.filter((i) => i.when).sort((a, b) => b.when.localeCompare(a.when)).slice(0, 5);
    }, [projects, works, reviews]);

    const tech = useMemo(() => {
        const count: Record<string, number> = {};
        projects.forEach((p) =>
            (p.techStack ?? []).forEach((t) => {
                const name = t.trim();
                if (name) count[name] = (count[name] ?? 0) + 1;
            })
        );
        return Object.entries(count).sort((a, b) => b[1] - a[1]).slice(0, 5);
    }, [projects]);

    const tiles = [
        { label: "Views", value: totalViews, note: `${plural(stats?.uniqueVisitors ?? 0, "visitor")}, last ${days} days`, href: undefined, loading: statsLoading },
        { label: "Projects", value: projects.length, note: drafts ? `${plural(drafts, "draft")} hidden` : "All published", href: "/admin/projects", loading: !content },
        { label: "Work", value: works.length, note: current ? `${current} current` : "None current", href: "/admin/work", loading: !content },
        { label: "Reviews", value: reviews.length, note: pending ? `${pending} waiting` : "All approved", href: "/admin/testimonials", loading: !content },
    ];

    return (
        <>
            <PageHeader eyebrow={greeting} title="Overview">
                <Segmented
                    label="Analytics period"
                    value={range}
                    onChange={setRange}
                    options={[
                        { value: "7", label: "7 days" },
                        { value: "30", label: "30 days" },
                        { value: "90", label: "90 days" },
                    ]}
                />
            </PageHeader>

            {/* Things waiting on the owner: the one place the orange is spent */}
            {content && (pending > 0 || drafts > 0) && (
                <section aria-label="Needs you" className="mb-6 overflow-hidden rounded-2xl border border-signal/40 md:mb-8">
                    {pending > 0 && (
                        <Link
                            href="/admin/testimonials"
                            className="group flex min-h-14 items-center gap-3 px-5 py-3 transition-colors hover:bg-surface"
                        >
                            <span aria-hidden className="live-dot shrink-0" />
                            <span className="flex-1 text-[15px] text-ink">
                                {plural(pending, "review")} {pending === 1 ? "is" : "are"} waiting for your approval
                            </span>
                            <span className="hidden text-sm font-medium text-signal sm:inline">Review</span>
                            <ArrowRight aria-hidden className="size-4 text-signal transition-transform group-hover:translate-x-0.5" />
                        </Link>
                    )}
                    {drafts > 0 && (
                        <Link
                            href="/admin/projects"
                            className={cn(
                                "group flex min-h-14 items-center gap-3 px-5 py-3 transition-colors hover:bg-surface",
                                pending > 0 && "border-t border-line"
                            )}
                        >
                            <span aria-hidden className="size-2 shrink-0 rounded-full border border-ink-muted" />
                            <span className="flex-1 text-[15px] text-ink">
                                {plural(drafts, "project")} {drafts === 1 ? "is" : "are"} still a draft and hidden from the site
                            </span>
                            <ArrowRight aria-hidden className="size-4 text-ink-muted transition-transform group-hover:translate-x-0.5" />
                        </Link>
                    )}
                </section>
            )}

            {/* Counts */}
            <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
                {tiles.map((t) => {
                    const body = (
                        <>
                            <span className="label-mono text-ink-muted">{t.label}</span>
                            {t.loading ? (
                                <SkeletonBlock className="mt-3 h-10 w-16" />
                            ) : (
                                <span className="font-display-condensed mt-2 block text-[44px] font-bold leading-none text-ink md:text-[52px]">
                                    {t.value >= 10000 ? `${(t.value / 1000).toFixed(1)}k` : t.value}
                                </span>
                            )}
                            <span className="mt-2 block text-sm text-ink-muted">{t.loading ? " " : t.note}</span>
                        </>
                    );
                    const box = "block rounded-2xl border border-line bg-surface p-4 md:p-5";
                    return t.href ? (
                        <Link key={t.label} href={t.href} className={cn(box, "transition-colors hover:border-line-2 hover:bg-surface-2")}>
                            {body}
                        </Link>
                    ) : (
                        <div key={t.label} className={box}>
                            {body}
                        </div>
                    );
                })}
            </div>

            {/* Traffic */}
            <div className="mt-4 grid grid-cols-1 gap-4 md:mt-6 lg:grid-cols-3">
                <Panel title="Views and clicks" description={`Every tracked visit and click, per day, over the last ${days} days.`} className="lg:col-span-2">
                    {statsLoading ? (
                        <SkeletonBlock className="h-[220px] w-full" />
                    ) : chartTotal === 0 ? (
                        <p className="flex h-[220px] items-center justify-center rounded-xl border border-dashed border-line-2 text-[15px] text-ink-muted">
                            Nothing recorded in this period yet.
                        </p>
                    ) : (
                        <div role="img" aria-label={`${chartTotal} views and clicks over the last ${days} days`} className="h-[220px] md:h-[260px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={chart} margin={{ top: 8, right: 4, left: -20, bottom: 0 }}>
                                    <defs>
                                        <linearGradient id="views-fill" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="0%" stopColor="var(--signal)" stopOpacity={0.28} />
                                            <stop offset="100%" stopColor="var(--signal)" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid vertical={false} stroke="var(--line)" />
                                    <XAxis
                                        dataKey="date"
                                        tickFormatter={formatDay}
                                        axisLine={false}
                                        tickLine={false}
                                        minTickGap={28}
                                        tick={{ fontSize: 12, fill: "var(--ink-muted)", fontFamily: "var(--font-geist-mono)" }}
                                        dy={8}
                                    />
                                    <YAxis
                                        allowDecimals={false}
                                        axisLine={false}
                                        tickLine={false}
                                        width={44}
                                        tick={{ fontSize: 12, fill: "var(--ink-muted)", fontFamily: "var(--font-geist-mono)" }}
                                    />
                                    <Tooltip
                                        cursor={{ stroke: "var(--line-2)" }}
                                        labelFormatter={(d) => formatDay(String(d))}
                                        formatter={(v) => [v, "Views and clicks"]}
                                        contentStyle={{
                                            background: "var(--surface-2)",
                                            border: "1px solid var(--line-2)",
                                            borderRadius: 12,
                                            color: "var(--ink)",
                                            fontSize: 14,
                                        }}
                                        labelStyle={{ color: "var(--ink-muted)", marginBottom: 4 }}
                                        itemStyle={{ color: "var(--ink)" }}
                                    />
                                    <Area type="monotone" dataKey="total" stroke="var(--signal)" strokeWidth={2} fill="url(#views-fill)" />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    )}
                </Panel>

                <Panel title="Most viewed" description={devices.length ? devices.join(" · ") : undefined}>
                    {statsLoading ? (
                        <div className="space-y-4">
                            {[0, 1, 2, 3].map((i) => (
                                <SkeletonBlock key={i} className="h-9 w-full" />
                            ))}
                        </div>
                    ) : pages.length === 0 ? (
                        <p className="text-[15px] text-ink-muted">No page views in this period yet.</p>
                    ) : (
                        <ul className="space-y-4">
                            {pages.map((p) => {
                                const share = totalViews ? Math.round((p.count / totalViews) * 100) : 0;
                                return (
                                    <li key={p._id}>
                                        <div className="flex items-baseline justify-between gap-3 text-[15px]">
                                            <span className="text-ink">{PAGE_NAMES[p._id] ?? p._id}</span>
                                            <span className="font-mono text-[13px] text-ink-muted">
                                                {p.count} <span className="text-ink-faint">· {share}%</span>
                                            </span>
                                        </div>
                                        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-3">
                                            <div className="h-full rounded-full bg-ink-muted" style={{ width: `${Math.max(share, 2)}%` }} />
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </Panel>
            </div>

            {/* Recent changes and shortcuts */}
            <div className="mt-4 grid grid-cols-1 gap-4 md:mt-6 lg:grid-cols-3">
                <Panel title="Recently changed" className="lg:col-span-2">
                    {!content ? (
                        <div className="space-y-3">
                            {[0, 1, 2].map((i) => (
                                <SkeletonBlock key={i} className="h-12 w-full" />
                            ))}
                        </div>
                    ) : recent.length === 0 ? (
                        <p className="text-[15px] text-ink-muted">Nothing here yet. Add a project to get started.</p>
                    ) : (
                        <ul className="-mx-2">
                            {recent.map((item) => (
                                <li key={`${item.kind}-${item.href}-${item.when}`}>
                                    <Link
                                        href={item.href}
                                        className="group flex min-h-14 items-center gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-surface-2"
                                    >
                                        <span className="label-mono w-16 shrink-0 text-ink-muted">{item.kind}</span>
                                        <span className="min-w-0 flex-1 truncate text-[15px] text-ink">{item.text}</span>
                                        <span className="hidden shrink-0 text-sm text-ink-muted sm:inline">{timeAgo(item.when)}</span>
                                        <ChevronRight aria-hidden className="size-4 shrink-0 text-ink-faint transition-colors group-hover:text-ink" />
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    )}
                </Panel>

                <div className="flex flex-col gap-4">
                    <Panel title="Add something">
                        <ul className="-mx-2">
                            {[
                                { label: "New project", href: "/admin/projects/add" },
                                { label: "New work entry", href: "/admin/work/add" },
                                { label: "New résumé", href: "/admin/resume/add" },
                            ].map((a) => (
                                <li key={a.href}>
                                    <Link
                                        href={a.href}
                                        className="group flex min-h-12 items-center gap-3 rounded-xl px-2 transition-colors hover:bg-surface-2"
                                    >
                                        <span className="flex size-8 items-center justify-center rounded-full border border-line-2 text-ink-muted transition-colors group-hover:border-signal group-hover:text-signal">
                                            <Plus aria-hidden className="size-4" />
                                        </span>
                                        <span className="flex-1 text-[15px] text-ink">{a.label}</span>
                                        <ChevronRight aria-hidden className="size-4 text-ink-faint transition-colors group-hover:text-ink" />
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </Panel>

                    {tech.length > 0 && (
                        <Panel title="Most used in projects">
                            <ul className="flex flex-wrap gap-2">
                                {tech.map(([name, n]) => (
                                    <li key={name} className="rounded-full border border-line-2 px-3 py-1.5 text-sm text-ink">
                                        {name} <span className="font-mono text-[12px] text-ink-muted">{n}</span>
                                    </li>
                                ))}
                            </ul>
                        </Panel>
                    )}
                </div>
            </div>
        </>
    );
}
