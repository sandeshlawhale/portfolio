"use client";

/**
 * The admin's building blocks. Everything reads the site's theme variables, so the admin
 * follows the visitor's day/night shift. Controls are at least 44px tall and text inputs use
 * 16px type, so phones neither miss taps nor zoom in on focus.
 */

import { forwardRef, useId, useState } from "react";
import Link from "next/link";
import * as Dialog from "@radix-ui/react-dialog";
import { ArrowLeft, ChevronDown, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

/* ---------- buttons ---------- */

type Variant = "primary" | "secondary" | "ghost" | "danger";

export function buttonClass(variant: Variant = "secondary", className?: string) {
    return cn(
        "inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full px-5 text-[15px] font-medium transition-[background-color,border-color,color,transform] duration-150 cursor-pointer active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 motion-reduce:active:scale-100",
        variant === "primary" && "bg-signal text-on-signal hover:brightness-110",
        variant === "secondary" && "border border-line-2 text-ink hover:border-ink-muted hover:bg-surface",
        variant === "ghost" && "text-ink-muted hover:bg-surface hover:text-ink",
        variant === "danger" && "border border-danger/50 text-danger hover:border-danger hover:bg-danger/10",
        className
    );
}

/** Round icon-only button; `label` is read out and shown as a tooltip. */
export const IconButton = forwardRef<
    HTMLButtonElement,
    React.ButtonHTMLAttributes<HTMLButtonElement> & { label: string; tone?: "default" | "danger" }
>(function IconButton({ label, tone = "default", className, children, ...props }, ref) {
    return (
        <button
            ref={ref}
            type="button"
            aria-label={label}
            title={label}
            className={cn(
                "inline-flex size-11 shrink-0 items-center justify-center rounded-full transition-colors cursor-pointer",
                tone === "danger" ? "text-ink-muted hover:bg-danger/10 hover:text-danger" : "text-ink-muted hover:bg-surface-2 hover:text-ink",
                className
            )}
            {...props}
        >
            {children}
        </button>
    );
});

export function Spinner({ className }: { className?: string }) {
    return <Loader2 aria-hidden className={cn("size-4 animate-spin motion-reduce:animate-none", className)} />;
}

/* ---------- page structure ---------- */

export function PageHeader({
    eyebrow,
    title,
    description,
    children,
}: {
    eyebrow?: string;
    title: string;
    description?: React.ReactNode;
    children?: React.ReactNode;
}) {
    return (
        <header className="mb-6 flex flex-col gap-4 md:mb-10 md:flex-row md:items-end md:justify-between">
            <div className="min-w-0">
                {eyebrow && <p className="label-mono text-ink-muted">{eyebrow}</p>}
                <h1 className="font-display-condensed mt-2 text-[clamp(44px,7vw,76px)] font-bold uppercase leading-[0.9] text-ink">
                    {title}
                </h1>
                {description && <p className="mt-3 max-w-[56ch] text-[15px] leading-relaxed text-ink-muted">{description}</p>}
            </div>
            {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
        </header>
    );
}

/** A titled card that groups related fields or content. */
export function Panel({
    title,
    description,
    action,
    children,
    className,
}: {
    title?: string;
    description?: React.ReactNode;
    action?: React.ReactNode;
    children: React.ReactNode;
    className?: string;
}) {
    return (
        <section className={cn("min-w-0 rounded-2xl border border-line bg-surface p-5 md:p-6", className)}>
            {(title || action) && (
                <div className="mb-5 flex items-start justify-between gap-4">
                    <div>
                        {title && <h2 className="text-[17px] font-semibold text-ink">{title}</h2>}
                        {description && <p className="mt-1 text-sm leading-relaxed text-ink-muted">{description}</p>}
                    </div>
                    {action}
                </div>
            )}
            {children}
        </section>
    );
}

export function EmptyState({ title, body, action }: { title: string; body?: string; action?: React.ReactNode }) {
    return (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-line-2 px-6 py-14 text-center">
            <p className="text-[17px] font-semibold text-ink">{title}</p>
            {body && <p className="mt-2 max-w-[42ch] text-[15px] text-ink-muted">{body}</p>}
            {action && <div className="mt-6">{action}</div>}
        </div>
    );
}

export function SkeletonBlock({ className }: { className?: string }) {
    return <div aria-hidden className={cn("animate-pulse rounded-lg bg-surface-2 motion-reduce:animate-none", className)} />;
}

/** Small label + dot: a filled orange dot means live on the site. */
export function StatusPill({ live, children }: { live?: boolean; children: React.ReactNode }) {
    return (
        <span
            className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[13px] font-medium leading-none",
                live ? "border-signal/40 text-ink" : "border-line-2 text-ink-muted"
            )}
        >
            <span aria-hidden className={cn("size-1.5 rounded-full", live ? "bg-signal" : "border border-ink-muted")} />
            {children}
        </span>
    );
}

/* ---------- filters ---------- */

/** A row of mutually exclusive choices (a segmented control). Scrolls sideways if it runs out of room. */
export function Segmented<T extends string>({
    label,
    value,
    onChange,
    options,
}: {
    label: string;
    value: T;
    onChange: (value: T) => void;
    options: { value: T; label: string; count?: number }[];
}) {
    return (
        <div role="group" aria-label={label} className="no-scrollbar -mx-1 overflow-x-auto px-1">
            <div className="inline-flex gap-1 rounded-full border border-line bg-surface p-1">
                {options.map((o) => {
                    const on = o.value === value;
                    return (
                        <button
                            key={o.value}
                            type="button"
                            aria-pressed={on}
                            onClick={() => onChange(o.value)}
                            className={cn(
                                "inline-flex min-h-10 items-center gap-2 whitespace-nowrap rounded-full px-4 text-sm font-medium transition-colors cursor-pointer",
                                on ? "bg-ink text-bg" : "text-ink-muted hover:text-ink"
                            )}
                        >
                            {o.label}
                            {o.count !== undefined && (
                                <span className={cn("font-mono text-[12px]", on ? "text-bg/70" : "text-ink-muted")}>{o.count}</span>
                            )}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}

/** A filter that is on or off, drawn as a chip. */
export function FilterChip({ on, onChange, children }: { on: boolean; onChange: (on: boolean) => void; children: React.ReactNode }) {
    return (
        <button
            type="button"
            aria-pressed={on}
            onClick={() => onChange(!on)}
            className={cn(
                "inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors cursor-pointer",
                on ? "border-ink bg-ink text-bg" : "border-line-2 text-ink-muted hover:border-ink-muted hover:text-ink"
            )}
        >
            {children}
        </button>
    );
}

/* ---------- form fields ---------- */

export const fieldClass =
    "block w-full min-h-12 rounded-xl border border-field-line bg-bg px-4 py-3 text-base text-ink placeholder:text-ink-muted transition-colors hover:border-ink-muted focus:border-signal focus:outline-none focus:ring-2 focus:ring-signal/25 focus-visible:outline-none disabled:opacity-50";

export function Field({
    label,
    htmlFor,
    hint,
    optional,
    action,
    children,
    className,
}: {
    label: string;
    htmlFor?: string;
    hint?: React.ReactNode;
    optional?: boolean;
    /** Sits at the right end of the label row, e.g. an info button */
    action?: React.ReactNode;
    children: React.ReactNode;
    className?: string;
}) {
    return (
        <div className={cn("space-y-2", className)}>
            <div className="flex items-center justify-between gap-3">
                <label htmlFor={htmlFor} className="flex items-baseline gap-2 text-[15px] font-medium text-ink-2">
                    {label}
                    {optional && <span className="text-[13px] font-normal text-ink-muted">Optional</span>}
                </label>
                {action}
            </div>
            {children}
            {hint && <p className="text-[13px] leading-relaxed text-ink-muted">{hint}</p>}
        </div>
    );
}

export const TextInput = forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
    function TextInput({ className, ...props }, ref) {
        return <input ref={ref} className={cn(fieldClass, className)} {...props} />;
    }
);

export const TextArea = forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
    function TextArea({ className, ...props }, ref) {
        return <textarea ref={ref} className={cn(fieldClass, "resize-y leading-relaxed", className)} {...props} />;
    }
);

export function Select({ className, children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
    return (
        <div className="relative">
            <select className={cn(fieldClass, "appearance-none pr-11 cursor-pointer", className)} {...props}>
                {children}
            </select>
            <ChevronDown aria-hidden className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-ink-muted" />
        </div>
    );
}

/** On/off setting with its label and an optional line of explanation; the whole row is the target. */
export function Toggle({
    label,
    hint,
    checked,
    onChange,
    className,
}: {
    label: string;
    hint?: string;
    checked: boolean;
    onChange: (checked: boolean) => void;
    className?: string;
}) {
    const id = useId();
    return (
        <div className={cn("flex items-center justify-between gap-4", className)}>
            <label htmlFor={id} className="min-w-0 cursor-pointer py-1">
                <span className="block text-[15px] font-medium text-ink-2">{label}</span>
                {hint && <span className="mt-0.5 block text-[13px] leading-relaxed text-ink-muted">{hint}</span>}
            </label>
            <SwitchControl id={id} checked={checked} onChange={onChange} />
        </div>
    );
}

export function SwitchControl({
    id,
    checked,
    onChange,
    label,
}: {
    id?: string;
    checked: boolean;
    onChange: (checked: boolean) => void;
    label?: string;
}) {
    return (
        <button
            id={id}
            type="button"
            role="switch"
            aria-checked={checked}
            aria-label={label}
            onClick={() => onChange(!checked)}
            // 44px tall hit area around a 28px track
            className="group relative inline-flex h-11 w-[52px] shrink-0 items-center cursor-pointer"
        >
            <span
                className={cn(
                    "absolute inset-x-0 top-1/2 h-7 -translate-y-1/2 rounded-full transition-colors",
                    checked ? "bg-signal" : "bg-ink-faint day:bg-ink-muted"
                )}
            />
            <span
                className={cn(
                    "absolute top-1/2 left-0.5 size-6 -translate-y-1/2 rounded-full bg-white shadow-sm transition-transform duration-200 motion-reduce:transition-none",
                    checked && "translate-x-6"
                )}
            />
        </button>
    );
}

/* ---------- forms ---------- */

export function FormHeader({
    backHref,
    backLabel,
    title,
    subtitle,
}: {
    backHref: string;
    backLabel: string;
    title: string;
    subtitle?: string;
}) {
    return (
        <header className="mb-6 md:mb-10">
            <Link
                href={backHref}
                className="-ml-2 inline-flex min-h-11 items-center gap-2 rounded-full px-2 text-[15px] text-ink-muted transition-colors hover:text-ink"
            >
                <ArrowLeft aria-hidden className="size-4" />
                {backLabel}
            </Link>
            <h1 className="font-display-condensed mt-2 text-[clamp(40px,6vw,64px)] font-bold uppercase leading-[0.9] text-ink">
                {title}
            </h1>
            {subtitle && <p className="mt-3 text-[15px] text-ink-muted">{subtitle}</p>}
        </header>
    );
}

/** Cancel and Save, pinned to the bottom of the screen while the form scrolls. */
export function FormBar({
    cancelHref,
    saving,
    saveLabel,
    note,
}: {
    cancelHref: string;
    saving: boolean;
    saveLabel: string;
    note?: string;
}) {
    return (
        <div className="sticky bottom-0 z-20 -mx-4 mt-8 border-t border-line bg-bg/95 px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] backdrop-blur md:-mx-8 md:px-8">
            <div className="flex items-center justify-end gap-2">
                {note && <p className="mr-auto hidden text-sm text-ink-muted sm:block">{note}</p>}
                <Link href={cancelHref} className={buttonClass("ghost", "flex-1 sm:flex-none")}>
                    Cancel
                </Link>
                <button type="submit" disabled={saving} aria-busy={saving} className={buttonClass("primary", "flex-[2] sm:flex-none sm:min-w-40")}>
                    {saving && <Spinner />}
                    {saving ? "Saving…" : saveLabel}
                </button>
            </div>
        </div>
    );
}

/* ---------- delete ---------- */

/**
 * Asks before deleting. A sheet at the bottom on phones, a centred dialog on larger screens.
 * `onConfirm` may return a promise; the dialog stays open with a spinner until it settles.
 */
export function ConfirmDelete({
    title,
    body = "This can't be undone.",
    confirmLabel = "Delete",
    onConfirm,
    trigger,
}: {
    title: string;
    body?: string;
    confirmLabel?: string;
    onConfirm: () => Promise<unknown> | void;
    trigger: React.ReactNode;
}) {
    const [open, setOpen] = useState(false);
    const [busy, setBusy] = useState(false);

    const confirm = async () => {
        setBusy(true);
        try {
            await onConfirm();
            setOpen(false);
        } catch {
            // the caller has already said what went wrong; keep the dialog open to try again
        } finally {
            setBusy(false);
        }
    };

    return (
        <Dialog.Root open={open} onOpenChange={(o) => !busy && setOpen(o)}>
            <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>
            <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 z-[70] bg-black/50 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
                <Dialog.Content
                    className="fixed inset-x-3 bottom-3 z-[71] rounded-3xl border border-line-2 bg-surface p-6 text-ink shadow-2xl outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:slide-in-from-bottom-4 sm:inset-x-auto sm:bottom-auto sm:left-1/2 sm:top-1/2 sm:w-[420px] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:data-[state=open]:slide-in-from-bottom-0 sm:data-[state=open]:zoom-in-95 motion-reduce:animate-none"
                >
                    <Dialog.Title className="text-xl font-semibold leading-snug">{title}</Dialog.Title>
                    <Dialog.Description className="mt-2 text-[15px] leading-relaxed text-ink-muted">{body}</Dialog.Description>
                    <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                        <Dialog.Close asChild>
                            <button type="button" disabled={busy} className={buttonClass("secondary")}>
                                Cancel
                            </button>
                        </Dialog.Close>
                        <button
                            type="button"
                            onClick={confirm}
                            disabled={busy}
                            aria-busy={busy}
                            className={buttonClass("primary", "bg-danger text-bg")}
                        >
                            {busy && <Spinner />}
                            {busy ? "Deleting…" : confirmLabel}
                        </button>
                    </div>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
}

/** The last block of an edit form: removes the item after asking. */
export function DangerZone({
    what,
    name,
    onDelete,
}: {
    what: string;
    name: string;
    onDelete: () => Promise<unknown>;
}) {
    return (
        <section className="mt-10 flex flex-col gap-4 rounded-2xl border border-danger/30 p-5 sm:flex-row sm:items-center sm:justify-between md:p-6">
            <div>
                <h2 className="text-[17px] font-semibold text-ink">Delete this {what}</h2>
                <p className="mt-1 text-sm text-ink-muted">It&apos;s removed from the site straight away and can&apos;t be brought back.</p>
            </div>
            <ConfirmDelete
                title={`Delete “${name}”?`}
                body={`The ${what} is removed from the site straight away. This can't be undone.`}
                confirmLabel={`Delete ${what}`}
                onConfirm={onDelete}
                trigger={
                    <button type="button" className={buttonClass("danger")}>
                        Delete {what}
                    </button>
                }
            />
        </section>
    );
}

/** "2026-12-09" → "9 Dec" */
export function formatDay(iso: string) {
    const d = new Date(`${iso}T00:00:00`);
    return d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}
