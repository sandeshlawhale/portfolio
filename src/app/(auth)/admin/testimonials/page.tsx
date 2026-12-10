"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Star, Trash2, User } from "lucide-react";
import { deleteTestimonial, getAllTestimonialsAdmin, updateTestimonialStatus } from "@/utils/api/testimonials";
import { ConfirmDelete, EmptyState, FilterChip, IconButton, PageHeader, Segmented, SkeletonBlock, SwitchControl } from "@/components/admin/kit";
import { cn } from "@/lib/utils";

type TestimonialItem = {
    _id: string;
    name: string;
    email: string;
    message: string;
    company?: string;
    role?: string;
    linkedinUrl?: string;
    image?: string;
    isActive: boolean;
    isFeatured: boolean;
    createdAt: string;
};

type Filter = "all" | "waiting" | "approved";

const dateOf = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export default function AdminTestimonialsPage() {
    const [reviews, setReviews] = useState<TestimonialItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<Filter>("all");
    const [featuredOnly, setFeaturedOnly] = useState(false);

    const load = () =>
        getAllTestimonialsAdmin()
            .then((data) => data.success && setReviews(data.result))
            .catch(() => toast.error("Couldn't load the reviews. Refresh to try again."))
            .finally(() => setLoading(false));

    useEffect(() => {
        load();
    }, []);

    // Flip at once, put it back if the server says no
    const setFlag = async (id: string, key: "isActive" | "isFeatured", value: boolean) => {
        setReviews((list) => list.map((t) => (t._id === id ? { ...t, [key]: value } : t)));
        try {
            await updateTestimonialStatus(id, { [key]: value });
            toast.success(
                key === "isActive"
                    ? value
                        ? "Approved. It's on the site now."
                        : "Hidden from the site"
                    : value
                      ? "Featured"
                      : "No longer featured"
            );
        } catch {
            setReviews((list) => list.map((t) => (t._id === id ? { ...t, [key]: !value } : t)));
            toast.error("Couldn't save that change. Try again.");
        }
    };

    const remove = async (id: string) => {
        try {
            await deleteTestimonial(id);
            toast.success("Review deleted");
            await load();
        } catch {
            toast.error("Couldn't delete the review. Try again.");
            throw new Error("delete failed");
        }
    };

    const waiting = reviews.filter((t) => !t.isActive).length;
    const shown = reviews.filter((t) => {
        if (filter === "waiting" && t.isActive) return false;
        if (filter === "approved" && !t.isActive) return false;
        if (featuredOnly && !t.isFeatured) return false;
        return true;
    });

    return (
        <>
            <PageHeader
                eyebrow={loading ? "Reviews" : waiting ? `${waiting} waiting` : "All approved"}
                title="Reviews"
                description="Reviews people leave on the site. Only approved ones are shown; featured ones go first."
            />

            <div className="mb-6 flex flex-wrap items-center gap-2">
                <Segmented
                    label="Show"
                    value={filter}
                    onChange={setFilter}
                    options={[
                        { value: "all", label: "All", count: reviews.length },
                        { value: "waiting", label: "Waiting", count: waiting },
                        { value: "approved", label: "Approved", count: reviews.length - waiting },
                    ]}
                />
                <FilterChip on={featuredOnly} onChange={setFeaturedOnly}>
                    <Star aria-hidden className="size-4" />
                    Featured
                </FilterChip>
            </div>

            {loading ? (
                <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-4 xl:grid-cols-3">
                    {[0, 1, 2].map((i) => (
                        <li key={i} className="space-y-4 rounded-2xl border border-line bg-surface p-5">
                            <div className="flex gap-3">
                                <SkeletonBlock className="size-11 rounded-full" />
                                <div className="flex-1 space-y-2">
                                    <SkeletonBlock className="h-4 w-1/2" />
                                    <SkeletonBlock className="h-3 w-2/3" />
                                </div>
                            </div>
                            <SkeletonBlock className="h-16 w-full" />
                        </li>
                    ))}
                </ul>
            ) : reviews.length === 0 ? (
                <EmptyState title="No reviews yet" body="When someone leaves a review on the site, it lands here for you to approve." />
            ) : shown.length === 0 ? (
                <EmptyState
                    title={filter === "waiting" ? "Nothing waiting" : "Nothing matches"}
                    body={filter === "waiting" ? "Every review has been looked at." : "No review fits these filters."}
                />
            ) : (
                <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-4 xl:grid-cols-3">
                    {shown.map((t) => (
                        <li
                            key={t._id}
                            className={cn(
                                "flex flex-col rounded-2xl border bg-surface p-5",
                                t.isActive ? "border-line" : "border-signal/40"
                            )}
                        >
                            <div className="flex items-start gap-3">
                                <span className="relative flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full border border-line bg-bg">
                                    {t.image ? (
                                        // eslint-disable-next-line @next/next/no-img-element
                                        <img src={t.image} alt="" className="size-full object-cover" />
                                    ) : (
                                        <User aria-hidden className="size-5 text-ink-faint" />
                                    )}
                                </span>
                                <div className="min-w-0 flex-1">
                                    <h2 className="truncate text-[16px] font-semibold text-ink">{t.name}</h2>
                                    <p className="truncate text-sm text-ink-muted">
                                        {t.role ? `${t.role}${t.company ? ` at ${t.company}` : ""}` : t.company || t.email}
                                    </p>
                                </div>
                                {!t.isActive && (
                                    <span className="shrink-0 rounded-full bg-signal px-2.5 py-1 text-[12px] font-medium leading-none text-on-signal">
                                        New
                                    </span>
                                )}
                            </div>

                            <p className="mt-4 whitespace-pre-line text-[15px] leading-relaxed text-ink-2">{t.message}</p>
                            <p className="mt-3 font-mono text-[12px] text-ink-muted">{dateOf(t.createdAt)}</p>

                            <div className="mt-auto" />
                            <div className="mt-5 flex items-center gap-2 border-t border-line pt-3">
                                <label className="flex items-center gap-1 text-sm text-ink-2">
                                    <SwitchControl
                                        checked={t.isActive}
                                        onChange={(v) => setFlag(t._id, "isActive", v)}
                                        label={`Approve the review from ${t.name}`}
                                    />
                                    <span aria-hidden>Approved</span>
                                </label>
                                <label className="ml-3 flex items-center gap-1 text-sm text-ink-2">
                                    <SwitchControl
                                        checked={t.isFeatured}
                                        onChange={(v) => setFlag(t._id, "isFeatured", v)}
                                        label={`Feature the review from ${t.name}`}
                                    />
                                    <span aria-hidden>Featured</span>
                                </label>
                                <ConfirmDelete
                                    title={`Delete ${t.name}'s review?`}
                                    confirmLabel="Delete review"
                                    onConfirm={() => remove(t._id)}
                                    trigger={
                                        <IconButton label={`Delete the review from ${t.name}`} tone="danger" className="ml-auto">
                                            <Trash2 aria-hidden className="size-[18px]" />
                                        </IconButton>
                                    }
                                />
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </>
    );
}
