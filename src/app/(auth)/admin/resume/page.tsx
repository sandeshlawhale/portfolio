"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { ExternalLink, FileText, Link as LinkIcon, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { deleteResume, getAllResumes, updateResume } from "@/utils/api/resume";
import {
    ConfirmDelete,
    EmptyState,
    IconButton,
    PageHeader,
    Segmented,
    Select,
    SkeletonBlock,
    Spinner,
    StatusPill,
    TextInput,
    buttonClass,
} from "@/components/admin/kit";

export interface Resume {
    _id: string;
    name: string;
    url: string;
    type: "file" | "link";
    isActive: boolean;
    createdAt: string;
}

type TypeFilter = "all" | "file" | "link";
type Sort = "newest" | "oldest" | "alphabetical";

const dateOf = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export default function AdminResumePage() {
    const [resumes, setResumes] = useState<Resume[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [type, setType] = useState<TypeFilter>("all");
    const [sort, setSort] = useState<Sort>("newest");
    const [activating, setActivating] = useState<string | null>(null);

    const load = () =>
        getAllResumes()
            .then((data) => data.success && setResumes(data.result))
            .catch(() => toast.error("Couldn't load the résumés. Refresh to try again."))
            .finally(() => setLoading(false));

    useEffect(() => {
        load();
    }, []);

    const setActive = async (id: string) => {
        setActivating(id);
        try {
            const formData = new FormData();
            formData.append("isActive", "true");
            await updateResume(id, formData);
            toast.success("The site now links to this résumé");
            await load();
        } catch {
            toast.error("Couldn't change the active résumé. Try again.");
        } finally {
            setActivating(null);
        }
    };

    const remove = async (id: string) => {
        try {
            await deleteResume(id);
            toast.success("Résumé deleted");
            await load();
        } catch {
            toast.error("Couldn't delete the résumé. Try again.");
            throw new Error("delete failed");
        }
    };

    const q = search.trim().toLowerCase();
    const shown = resumes
        .filter((r) => (!q || r.name.toLowerCase().includes(q)) && (type === "all" || r.type === type))
        .sort((a, b) =>
            sort === "alphabetical"
                ? a.name.localeCompare(b.name)
                : (new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()) * (sort === "newest" ? 1 : -1)
        );

    return (
        <>
            <PageHeader
                eyebrow={loading ? "Résumé" : `${resumes.length} versions`}
                title="Résumé"
                description="The active one is what the résumé buttons on the site open."
            >
                <Link href="/admin/resume/add" className={buttonClass("primary")}>
                    <Plus aria-hidden className="size-4" />
                    New résumé
                </Link>
            </PageHeader>

            <div className="mb-6 grid gap-2 sm:flex sm:flex-wrap sm:items-center">
                <div className="relative sm:w-72">
                    <label htmlFor="resume-search" className="sr-only">
                        Search by name
                    </label>
                    <Search aria-hidden className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-ink-muted" />
                    <TextInput
                        id="resume-search"
                        type="search"
                        placeholder="Search by name"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="min-h-11 rounded-full py-2 pl-11"
                    />
                </div>
                <Segmented
                    label="Type"
                    value={type}
                    onChange={setType}
                    options={[
                        { value: "all", label: "All" },
                        { value: "file", label: "Files" },
                        { value: "link", label: "Links" },
                    ]}
                />
                <div className="sm:w-44">
                    <label htmlFor="resume-sort" className="sr-only">
                        Sort
                    </label>
                    <Select id="resume-sort" value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="min-h-11 rounded-full py-2 text-sm">
                        <option value="newest">Newest first</option>
                        <option value="oldest">Oldest first</option>
                        <option value="alphabetical">A to Z</option>
                    </Select>
                </div>
            </div>

            {loading ? (
                <ul className="space-y-3">
                    {[0, 1].map((i) => (
                        <li key={i} className="flex gap-4 rounded-2xl border border-line bg-surface p-4 md:p-5">
                            <SkeletonBlock className="size-12 rounded-xl" />
                            <div className="flex-1 space-y-2">
                                <SkeletonBlock className="h-5 w-1/2" />
                                <SkeletonBlock className="h-4 w-1/3" />
                            </div>
                        </li>
                    ))}
                </ul>
            ) : resumes.length === 0 ? (
                <EmptyState
                    title="No résumé yet"
                    body="Upload a PDF or add a link, then make it active so the site links to it."
                    action={
                        <Link href="/admin/resume/add" className={buttonClass("primary")}>
                            <Plus aria-hidden className="size-4" />
                            New résumé
                        </Link>
                    }
                />
            ) : shown.length === 0 ? (
                <EmptyState title="Nothing matches" body="No résumé fits this search." />
            ) : (
                <ul className="space-y-3">
                    {shown.map((r) => {
                        const isLink = r.type === "link";
                        const kind = isLink ? "Link" : r.url.toLowerCase().endsWith(".pdf") ? "PDF" : "Word document";
                        return (
                            <li
                                key={r._id}
                                className={`flex flex-col gap-3 rounded-2xl border bg-surface p-4 sm:flex-row sm:items-center md:p-5 ${
                                    r.isActive ? "border-signal/40" : "border-line"
                                }`}
                            >
                                <div className="flex min-w-0 flex-1 items-start gap-4">
                                    <span className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-line bg-bg text-ink-muted">
                                        {isLink ? <LinkIcon aria-hidden className="size-5" /> : <FileText aria-hidden className="size-5" />}
                                    </span>
                                    <div className="min-w-0 flex-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h2 className="truncate text-[17px] font-semibold text-ink">{r.name}</h2>
                                            {r.isActive && <StatusPill live>Active</StatusPill>}
                                        </div>
                                        <p className="mt-1 text-sm text-ink-muted">
                                            {kind} · Added {dateOf(r.createdAt)}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center justify-end gap-1 border-t border-line pt-3 sm:border-0 sm:pt-0">
                                    {!r.isActive && (
                                        <button
                                            type="button"
                                            onClick={() => setActive(r._id)}
                                            disabled={activating !== null}
                                            className={buttonClass("secondary", "mr-auto min-h-11 text-sm sm:mr-2")}
                                        >
                                            {activating === r._id && <Spinner />}
                                            Make active
                                        </button>
                                    )}
                                    <a
                                        href={r.url}
                                        target="_blank"
                                        rel="noreferrer"
                                        aria-label={`Open ${r.name}`}
                                        title="Open"
                                        className="inline-flex size-11 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-surface-2 hover:text-ink"
                                    >
                                        <ExternalLink aria-hidden className="size-[18px]" />
                                    </a>
                                    <Link
                                        href={`/admin/resume/${r._id}/edit`}
                                        aria-label={`Edit ${r.name}`}
                                        title="Edit"
                                        className="inline-flex size-11 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-surface-2 hover:text-ink"
                                    >
                                        <Pencil aria-hidden className="size-[18px]" />
                                    </Link>
                                    <ConfirmDelete
                                        title={`Delete “${r.name}”?`}
                                        body={
                                            r.isActive
                                                ? "This is the active résumé, so the résumé buttons on the site will have nothing to open until you make another one active. This can't be undone."
                                                : "This can't be undone."
                                        }
                                        confirmLabel="Delete résumé"
                                        onConfirm={() => remove(r._id)}
                                        trigger={
                                            <IconButton label={`Delete ${r.name}`} tone="danger">
                                                <Trash2 aria-hidden className="size-[18px]" />
                                            </IconButton>
                                        }
                                    />
                                </div>
                            </li>
                        );
                    })}
                </ul>
            )}
        </>
    );
}
