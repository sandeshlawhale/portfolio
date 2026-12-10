"use client";

/**
 * Opens a note to write in, like Keep: a title, then free text or a checklist.
 * Saves by itself a moment after you stop typing, and again when you close it.
 * Full screen on phones, a centred card on larger screens.
 */

import { forwardRef, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { toast } from "sonner";
import { ArrowLeft, ChevronDown, ListChecks, Pin, PinOff, Plus, Text, Trash2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { createNote, deleteNote, updateNote, type Note, type NoteDraft } from "@/utils/api/notes";
import { ConfirmDelete, IconButton } from "./kit";

type Item = { key: string; text: string; done: boolean };
type Draft = Omit<NoteDraft, "items"> & { items: Item[] };
type SaveState = "idle" | "saving" | "saved" | "error";

let keySeed = 0;
const newKey = () => `i${Date.now().toString(36)}${(keySeed++).toString(36)}`;

const toDraft = (n?: Partial<Note>, kind: "text" | "list" = "text"): Draft => ({
    title: n?.title ?? "",
    kind: n?.kind ?? kind,
    text: n?.text ?? "",
    items: (n?.items ?? []).map((i) => ({ key: i._id ?? newKey(), text: i.text, done: i.done })),
    pinned: n?.pinned ?? false,
});

const toPayload = (d: Draft): NoteDraft => ({
    title: d.title.trim(),
    kind: d.kind,
    text: d.text,
    items: d.items.filter((i) => i.text.trim()).map(({ text, done }) => ({ text, done })),
    pinned: d.pinned,
});

const isEmpty = (d: Draft) => !d.title.trim() && !d.text.trim() && !d.items.some((i) => i.text.trim());

export function timeAgo(iso: string) {
    const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
    if (s < 60) return "just now";
    if (s < 3600) return `${Math.floor(s / 60)} min ago`;
    if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
    if (s < 86400 * 7) return `${Math.floor(s / 86400)} d ago`;
    return new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

/** A round tick box. Used in the editor and on note cards. */
export function CheckBox({
    checked,
    onChange,
    label,
    size = "md",
}: {
    checked: boolean;
    onChange: (v: boolean) => void;
    label: string;
    size?: "sm" | "md";
}) {
    return (
        <button
            type="button"
            role="checkbox"
            aria-checked={checked}
            aria-label={label}
            onClick={(e) => {
                e.stopPropagation();
                onChange(!checked);
            }}
            className={cn(
                "group/cb inline-flex shrink-0 items-center justify-center rounded-full cursor-pointer focus-visible:outline-none",
                size === "md" ? "size-11" : "size-8"
            )}
        >
            <span
                className={cn(
                    "flex items-center justify-center rounded-[6px] border-2 transition-colors group-focus-visible/cb:ring-2 group-focus-visible/cb:ring-signal",
                    size === "md" ? "size-5" : "size-[18px]",
                    checked ? "border-ink-muted bg-ink-muted text-bg" : "border-field-line group-hover/cb:border-ink-muted"
                )}
            >
                {checked && (
                    <svg viewBox="0 0 12 12" aria-hidden className="size-3">
                        <path d="M2.5 6.2 5 8.6l4.6-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                )}
            </span>
        </button>
    );
}

const AutoTextArea = forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement> & { value: string }>(
    function AutoTextArea(props, outer) {
        const ref = useRef<HTMLTextAreaElement | null>(null);
        useLayoutEffect(() => {
            const el = ref.current;
            if (!el) return;
            el.style.height = "auto";
            el.style.height = `${el.scrollHeight}px`;
        }, [props.value]);
        return (
            <textarea
                ref={(el) => {
                    ref.current = el;
                    if (typeof outer === "function") outer(el);
                    else if (outer) outer.current = el;
                }}
                rows={1}
                {...props}
            />
        );
    }
);

export function NoteEditor({
    open,
    note,
    startKind,
    onClose,
    onSaved,
    onDeleted,
}: {
    open: boolean;
    /** The note to edit, or null for a new one */
    note: Note | null;
    startKind: "text" | "list";
    onClose: () => void;
    onSaved: (n: Note) => void;
    onDeleted: (id: string) => void;
}) {
    const [draft, setDraft] = useState<Draft>(() => toDraft(note ?? undefined, startKind));
    const [state, setState] = useState<SaveState>("idle");
    const [showTicked, setShowTicked] = useState(true);
    const idRef = useRef<string | null>(note?._id ?? null);
    const updatedRef = useRef<string | null>(note?.updatedAt ?? null);
    const draftRef = useRef(draft);
    const dirtyRef = useRef(false);
    const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
    const chain = useRef<Promise<unknown>>(Promise.resolve());
    const focusKey = useRef<string | null>(null);
    const listRef = useRef<HTMLUListElement>(null);
    const bodyRef = useRef<HTMLTextAreaElement>(null);

    draftRef.current = draft;

    // Saves run one after another, so a new note is created once and then updated
    const save = useCallback(() => {
        if (timer.current) clearTimeout(timer.current);
        timer.current = null;
        if (!dirtyRef.current) return chain.current;
        dirtyRef.current = false;
        chain.current = chain.current.then(async () => {
            const d = draftRef.current;
            if (!idRef.current && isEmpty(d)) return;
            setState("saving");
            try {
                const saved = idRef.current
                    ? await updateNote(idRef.current, toPayload(d))
                    : await createNote(toPayload(d));
                idRef.current = saved._id;
                updatedRef.current = saved.updatedAt;
                onSaved(saved);
                setState("saved");
            } catch (e) {
                dirtyRef.current = true;
                setState("error");
                toast.error(e instanceof Error ? `Couldn't save: ${e.message}` : "Couldn't save the note");
            }
        });
        return chain.current;
    }, [onSaved]);

    const change = (fn: (d: Draft) => Draft) => {
        setDraft((d) => {
            const next = fn(d);
            draftRef.current = next;
            return next;
        });
        dirtyRef.current = true;
        if (timer.current) clearTimeout(timer.current);
        timer.current = setTimeout(save, 700);
    };

    // Save when the phone switches app or the tab is hidden
    useEffect(() => {
        const onHide = () => document.visibilityState === "hidden" && save();
        document.addEventListener("visibilitychange", onHide);
        return () => document.removeEventListener("visibilitychange", onHide);
    }, [save]);

    // Put the cursor in the item that was just added
    useEffect(() => {
        if (!focusKey.current) return;
        const el = listRef.current?.querySelector<HTMLInputElement>(`[data-key="${focusKey.current}"]`);
        focusKey.current = null;
        el?.focus();
    });

    const close = async () => {
        await save();
        onClose();
    };

    /* ----- checklist ----- */
    const setItem = (key: string, patch: Partial<Item>) =>
        change((d) => ({ ...d, items: d.items.map((i) => (i.key === key ? { ...i, ...patch } : i)) }));

    const addItem = (afterKey?: string, text = "") => {
        const item = { key: newKey(), text, done: false };
        focusKey.current = item.key;
        change((d) => {
            const items = [...d.items];
            const at = afterKey ? items.findIndex((i) => i.key === afterKey) + 1 : items.filter((i) => !i.done).length;
            items.splice(at, 0, item);
            return { ...d, items };
        });
    };

    const removeItem = (key: string, focusPrev = false) => {
        const open = draftRef.current.items.filter((i) => !i.done);
        const idx = open.findIndex((i) => i.key === key);
        if (focusPrev && idx > 0) focusKey.current = open[idx - 1].key;
        change((d) => ({ ...d, items: d.items.filter((i) => i.key !== key) }));
    };

    const pasteLines = (key: string, e: React.ClipboardEvent<HTMLInputElement>) => {
        const lines = e.clipboardData.getData("text").split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
        if (lines.length < 2) return;
        e.preventDefault();
        change((d) => {
            const items = [...d.items];
            const at = items.findIndex((i) => i.key === key);
            const cur = items[at];
            const added = lines.slice(1).map((text) => ({ key: newKey(), text, done: false }));
            items.splice(at, 1, { ...cur, text: cur.text + lines[0] }, ...added);
            focusKey.current = added[added.length - 1].key;
            return { ...d, items };
        });
    };

    const switchKind = () =>
        change((d) => {
            if (d.kind === "text") {
                const items = d.text.split(/\r?\n/).map((t) => t.trim()).filter(Boolean).map((text) => ({ key: newKey(), text, done: false }));
                if (!items.length) focusKey.current = null;
                return { ...d, kind: "list", items, text: "" };
            }
            return { ...d, kind: "text", text: d.items.map((i) => i.text).filter(Boolean).join("\n"), items: [] };
        });

    const openItems = draft.items.filter((i) => !i.done);
    const ticked = draft.items.filter((i) => i.done);

    const status =
        state === "saving"
            ? "Saving…"
            : state === "error"
              ? "Not saved"
              : updatedRef.current
                ? `Edited ${timeAgo(updatedRef.current)}`
                : "New note";

    return (
        <Dialog.Root open={open} onOpenChange={(o) => !o && close()}>
            <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 z-[60] bg-black/50 data-[state=open]:animate-in data-[state=open]:fade-in-0 motion-reduce:animate-none" />
                <Dialog.Content
                    aria-describedby={undefined}
                    onOpenAutoFocus={(e) => {
                        e.preventDefault();
                        if (note) return; // opening an existing note shouldn't pop up the keyboard
                        if (draft.kind === "text") bodyRef.current?.focus();
                        else addItem();
                    }}
                    className="fixed inset-0 z-[61] flex flex-col bg-surface text-ink outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 motion-reduce:animate-none sm:inset-auto sm:left-1/2 sm:top-[8vh] sm:max-h-[84vh] sm:w-[min(640px,calc(100vw-48px))] sm:-translate-x-1/2 sm:rounded-3xl sm:border sm:border-line-2 sm:shadow-2xl sm:data-[state=open]:zoom-in-95"
                >
                    {/* top bar */}
                    <div className="flex items-center gap-1 px-2 pt-[max(8px,env(safe-area-inset-top))] sm:px-3 sm:pt-3">
                        <IconButton label="Close" onClick={close} className="sm:hidden">
                            <ArrowLeft className="size-5" />
                        </IconButton>
                        <div className="flex-1" />
                        <IconButton
                            label={draft.pinned ? "Unpin" : "Pin to the top"}
                            aria-pressed={draft.pinned}
                            onClick={() => change((d) => ({ ...d, pinned: !d.pinned }))}
                            className={draft.pinned ? "text-signal hover:text-signal" : undefined}
                        >
                            {draft.pinned ? <PinOff className="size-5" /> : <Pin className="size-5" />}
                        </IconButton>
                        <IconButton label={draft.kind === "text" ? "Show checkboxes" : "Hide checkboxes"} onClick={switchKind}>
                            {draft.kind === "text" ? <ListChecks className="size-5" /> : <Text className="size-5" />}
                        </IconButton>
                        {idRef.current && (
                            <ConfirmDelete
                                title="Delete this note?"
                                body="It's removed for good. This can't be undone."
                                confirmLabel="Delete note"
                                onConfirm={async () => {
                                    if (timer.current) clearTimeout(timer.current);
                                    dirtyRef.current = false;
                                    try {
                                        await chain.current;
                                        await deleteNote(idRef.current!);
                                        onDeleted(idRef.current!);
                                        toast.success("Note deleted");
                                        onClose();
                                    } catch (e) {
                                        toast.error(e instanceof Error ? e.message : "Couldn't delete the note");
                                        throw e;
                                    }
                                }}
                                trigger={
                                    <IconButton label="Delete note" tone="danger">
                                        <Trash2 className="size-5" />
                                    </IconButton>
                                }
                            />
                        )}
                        <IconButton label="Close" onClick={close} className="hidden sm:inline-flex">
                            <X className="size-5" />
                        </IconButton>
                    </div>

                    {/* writing area */}
                    <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-6 sm:px-7">
                        <Dialog.Title className="sr-only">{note ? "Edit note" : "New note"}</Dialog.Title>
                        <AutoTextArea
                                value={draft.title}
                                onChange={(e) => change((d) => ({ ...d, title: e.target.value.replace(/\n/g, " ") }))}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter") {
                                        e.preventDefault();
                                        if (draft.kind === "text") bodyRef.current?.focus();
                                        else if (openItems[0]) listRef.current?.querySelector<HTMLInputElement>("input")?.focus();
                                        else addItem();
                                    }
                                }}
                                placeholder="Title"
                                aria-label="Title"
                                maxLength={200}
                                className="mt-1 block w-full resize-none overflow-hidden bg-transparent text-[22px] font-semibold leading-snug text-ink outline-none placeholder:text-ink-muted"
                            />

                        {draft.kind === "text" ? (
                            <AutoTextArea
                                ref={bodyRef}
                                value={draft.text}
                                onChange={(e) => change((d) => ({ ...d, text: e.target.value }))}
                                placeholder="Note"
                                aria-label="Note"
                                className="mt-3 block min-h-[40vh] w-full resize-none overflow-hidden bg-transparent text-base leading-relaxed text-ink outline-none placeholder:text-ink-muted sm:min-h-[200px]"
                            />
                        ) : (
                            <div className="mt-2">
                                <ul ref={listRef} className="-ml-3">
                                    {openItems.map((item) => (
                                        <li key={item.key} className="group/item flex items-center">
                                            <CheckBox checked={false} onChange={(v) => setItem(item.key, { done: v })} label={`Tick “${item.text || "empty item"}”`} />
                                            <input
                                                data-key={item.key}
                                                value={item.text}
                                                onChange={(e) => setItem(item.key, { text: e.target.value })}
                                                onPaste={(e) => pasteLines(item.key, e)}
                                                onKeyDown={(e) => {
                                                    if (e.key === "Enter" && !e.nativeEvent.isComposing) {
                                                        e.preventDefault();
                                                        addItem(item.key);
                                                    } else if (e.key === "Backspace" && item.text === "") {
                                                        e.preventDefault();
                                                        removeItem(item.key, true);
                                                    }
                                                }}
                                                aria-label="List item"
                                                maxLength={1000}
                                                enterKeyHint="next"
                                                className="min-h-11 min-w-0 flex-1 bg-transparent text-base text-ink outline-none"
                                            />
                                            <IconButton
                                                label="Remove item"
                                                onClick={() => removeItem(item.key)}
                                                className="size-10 opacity-60 sm:opacity-0 sm:group-hover/item:opacity-100 sm:group-focus-within/item:opacity-100"
                                            >
                                                <X className="size-4" />
                                            </IconButton>
                                        </li>
                                    ))}
                                </ul>
                                <button
                                    type="button"
                                    onClick={() => addItem()}
                                    className="-ml-3 flex min-h-11 items-center gap-0 text-[15px] text-ink-muted transition-colors hover:text-ink cursor-pointer"
                                >
                                    <span className="flex size-11 items-center justify-center">
                                        <Plus aria-hidden className="size-5" />
                                    </span>
                                    List item
                                </button>

                                {ticked.length > 0 && (
                                    <div className="mt-3 border-t border-line pt-2">
                                        <button
                                            type="button"
                                            onClick={() => setShowTicked((v) => !v)}
                                            aria-expanded={showTicked}
                                            className="-ml-3 flex min-h-11 items-center text-[15px] text-ink-muted transition-colors hover:text-ink cursor-pointer"
                                        >
                                            <span className="flex size-11 items-center justify-center">
                                                <ChevronDown aria-hidden className={cn("size-5 transition-transform", !showTicked && "-rotate-90")} />
                                            </span>
                                            {ticked.length} ticked {ticked.length === 1 ? "item" : "items"}
                                        </button>
                                        {showTicked && (
                                            <ul className="-ml-3">
                                                {ticked.map((item) => (
                                                    <li key={item.key} className="group/item flex items-center">
                                                        <CheckBox checked onChange={(v) => setItem(item.key, { done: v })} label={`Untick “${item.text}”`} />
                                                        <input
                                                            value={item.text}
                                                            onChange={(e) => setItem(item.key, { text: e.target.value })}
                                                            aria-label="Ticked item"
                                                            maxLength={1000}
                                                            className="min-h-11 min-w-0 flex-1 bg-transparent text-base text-ink-muted line-through outline-none"
                                                        />
                                                        <IconButton
                                                            label="Remove item"
                                                            onClick={() => removeItem(item.key)}
                                                            className="size-10 opacity-60 sm:opacity-0 sm:group-hover/item:opacity-100 sm:group-focus-within/item:opacity-100"
                                                        >
                                                            <X className="size-4" />
                                                        </IconButton>
                                                    </li>
                                                ))}
                                            </ul>
                                        )}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* footer */}
                    <div className="flex items-center justify-between gap-3 border-t border-line px-5 py-2 pb-[max(8px,env(safe-area-inset-bottom))] sm:px-7">
                        <p
                            aria-live="polite"
                            className={cn("text-[13px]", state === "error" ? "text-danger" : "text-ink-muted")}
                        >
                            {status}
                        </p>
                        {state === "error" ? (
                            <button type="button" onClick={() => { dirtyRef.current = true; save(); }} className="min-h-10 rounded-full px-4 text-sm font-medium text-ink hover:bg-surface-2 cursor-pointer">
                                Try again
                            </button>
                        ) : (
                            <button type="button" onClick={close} className="min-h-10 rounded-full px-4 text-sm font-medium text-ink hover:bg-surface-2 cursor-pointer">
                                Done
                            </button>
                        )}
                    </div>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
}
