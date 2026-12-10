"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { ListChecks, Pin, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { getNotes, updateNote, type Note } from "@/utils/api/notes";
import { EmptyState, PageHeader, SkeletonBlock } from "@/components/admin/kit";
import { CheckBox, NoteEditor, timeAgo } from "@/components/admin/note-editor";

const byOrder = (a: Note, b: Note) =>
    Number(b.pinned) - Number(a.pinned) || new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();

export default function NotesPage() {
    const [notes, setNotes] = useState<Note[] | null>(null);
    const [query, setQuery] = useState("");
    // `editing` is the open note; `undefined` means the editor is closed, `null` a new note
    const [editing, setEditing] = useState<Note | null | undefined>(undefined);
    const [startKind, setStartKind] = useState<"text" | "list">("text");
    const [editorKey, setEditorKey] = useState(0);

    useEffect(() => {
        getNotes()
            .then((n) => setNotes(n.sort(byOrder)))
            .catch((e) => {
                setNotes([]);
                toast.error(e instanceof Error ? `Couldn't load notes: ${e.message}` : "Couldn't load notes");
            });
    }, []);

    const open = (note: Note | null, kind: "text" | "list" = "text") => {
        setStartKind(kind);
        setEditing(note);
        setEditorKey((k) => k + 1);
    };

    const onSaved = useCallback((saved: Note) => {
        setNotes((list) => [saved, ...(list ?? []).filter((n) => n._id !== saved._id)].sort(byOrder));
    }, []);

    const onDeleted = useCallback((id: string) => {
        setNotes((list) => (list ?? []).filter((n) => n._id !== id));
    }, []);

    // Tick an item straight from the card
    const toggleItem = async (note: Note, index: number) => {
        const items = note.items.map((it, i) => (i === index ? { ...it, done: !it.done } : it));
        setNotes((list) => (list ?? []).map((n) => (n._id === note._id ? { ...n, items } : n)));
        try {
            const saved = await updateNote(note._id, { items: items.map(({ text, done }) => ({ text, done })) });
            setNotes((list) => (list ?? []).map((n) => (n._id === saved._id ? saved : n)));
        } catch (e) {
            setNotes((list) => (list ?? []).map((n) => (n._id === note._id ? note : n)));
            toast.error(e instanceof Error ? `Couldn't save: ${e.message}` : "Couldn't save the note");
        }
    };

    const shown = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!notes || !q) return notes ?? [];
        return notes.filter((n) =>
            [n.title, n.text, ...n.items.map((i) => i.text)].some((t) => t?.toLowerCase().includes(q))
        );
    }, [notes, query]);

    const pinned = shown.filter((n) => n.pinned);
    const others = shown.filter((n) => !n.pinned);

    return (
        <>
            <PageHeader
                eyebrow="Only you can see these"
                title="Notes"
                description="Ideas, to-dos and anything else worth keeping. They never appear on the site."
            />

            {/* quick start, like Keep's "Take a note…" */}
            <div className="mx-auto mb-6 flex max-w-xl items-center rounded-2xl border border-line-2 bg-surface shadow-sm transition-colors hover:border-ink-faint">
                <button
                    type="button"
                    onClick={() => open(null, "text")}
                    className="min-h-14 flex-1 cursor-text rounded-l-2xl px-5 text-left text-base text-ink-muted"
                >
                    Take a note…
                </button>
                <button
                    type="button"
                    onClick={() => open(null, "list")}
                    aria-label="New list"
                    title="New list"
                    className="mr-1.5 inline-flex size-11 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-surface-2 hover:text-ink cursor-pointer"
                >
                    <ListChecks aria-hidden className="size-5" />
                </button>
            </div>

            {notes && notes.length > 3 && (
                <label className="relative mx-auto mb-6 block max-w-xl">
                    <span className="sr-only">Search notes</span>
                    <Search aria-hidden className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-ink-muted" />
                    <input
                        type="search"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search notes"
                        className="min-h-11 w-full rounded-full border border-field-line bg-bg pl-11 pr-4 text-base text-ink outline-none transition-colors placeholder:text-ink-muted focus:border-signal focus:ring-2 focus:ring-signal/25"
                    />
                </label>
            )}

            {notes === null ? (
                <div className="columns-2 gap-3 md:columns-3 xl:columns-4">
                    {[120, 180, 90, 150, 110, 200, 140, 100].map((h, i) => (
                        <div key={i} style={{ height: h }} className="mb-3 break-inside-avoid">
                            <SkeletonBlock className="h-full w-full rounded-2xl" />
                        </div>
                    ))}
                </div>
            ) : notes.length === 0 ? (
                <EmptyState title="No notes yet" body="Tap “Take a note…” above to write your first one." />
            ) : shown.length === 0 ? (
                <EmptyState title="Nothing matches" body={`No notes contain “${query.trim()}”.`} />
            ) : (
                <div className="space-y-8">
                    {pinned.length > 0 && <NoteGroup label="Pinned" notes={pinned} onOpen={open} onToggle={toggleItem} />}
                    {others.length > 0 && (
                        <NoteGroup label={pinned.length ? "Others" : undefined} notes={others} onOpen={open} onToggle={toggleItem} />
                    )}
                </div>
            )}

            {editing !== undefined && (
                <NoteEditor
                    key={editorKey}
                    open
                    note={editing}
                    startKind={startKind}
                    onClose={() => setEditing(undefined)}
                    onSaved={onSaved}
                    onDeleted={onDeleted}
                />
            )}
        </>
    );
}

function NoteGroup({
    label,
    notes,
    onOpen,
    onToggle,
}: {
    label?: string;
    notes: Note[];
    onOpen: (n: Note) => void;
    onToggle: (n: Note, index: number) => void;
}) {
    return (
        <section>
            {label && <h2 className="label-mono mb-3 text-ink-muted">{label}</h2>}
            <ul className="columns-2 gap-3 md:columns-3 xl:columns-4">
                {notes.map((n) => (
                    <li key={n._id} className="mb-3 break-inside-avoid">
                        <NoteCard note={n} onOpen={() => onOpen(n)} onToggle={(i) => onToggle(n, i)} />
                    </li>
                ))}
            </ul>
        </section>
    );
}

const MAX_ITEMS = 8;

function NoteCard({ note, onOpen, onToggle }: { note: Note; onOpen: () => void; onToggle: (index: number) => void }) {
    const open = note.items.map((it, i) => ({ ...it, i })).filter((it) => !it.done);
    const tickedCount = note.items.length - open.length;
    const empty = !note.title && !note.text.trim() && note.items.length === 0;

    return (
        <article className="group relative rounded-2xl border border-line bg-surface p-4 transition-colors hover:border-line-2 has-[button.card-open:focus-visible]:ring-2 has-[button.card-open:focus-visible]:ring-signal">
            {/* the whole card opens the note; tick boxes sit above this layer */}
            <button
                type="button"
                onClick={onOpen}
                aria-label={`Open note ${note.title || "untitled"}`}
                className="card-open absolute inset-0 z-0 rounded-2xl cursor-pointer focus-visible:outline-none"
            />
            <div className="pointer-events-none relative">
                {(note.title || note.pinned) && (
                    <div className="mb-1.5 flex items-start gap-2">
                        {note.title && <h3 className="min-w-0 flex-1 break-words text-[15px] font-semibold leading-snug text-ink">{note.title}</h3>}
                        {note.pinned && <Pin aria-label="Pinned" className="ml-auto mt-0.5 size-3.5 shrink-0 text-signal" />}
                    </div>
                )}

                {note.kind === "text" ? (
                    note.text.trim() && (
                        <p className="line-clamp-[10] whitespace-pre-wrap break-words text-[14px] leading-relaxed text-ink-2">{note.text}</p>
                    )
                ) : (
                    <>
                        <ul className="-ml-2 space-y-0">
                            {open.slice(0, MAX_ITEMS).map((it) => (
                                <li key={it.i} className="flex items-start">
                                    <span className="pointer-events-auto relative z-10 -my-1.5">
                                        <CheckBox size="sm" checked={false} onChange={() => onToggle(it.i)} label={`Tick “${it.text}”`} />
                                    </span>
                                    <span className="min-w-0 break-words pt-[3px] text-[14px] leading-snug text-ink-2">{it.text}</span>
                                </li>
                            ))}
                        </ul>
                        {(open.length > MAX_ITEMS || tickedCount > 0) && (
                            <p className="mt-1.5 text-[13px] text-ink-muted">
                                {[
                                    open.length > MAX_ITEMS && `+${open.length - MAX_ITEMS} more`,
                                    tickedCount > 0 && `${tickedCount} ticked`,
                                ]
                                    .filter(Boolean)
                                    .join(" · ")}
                            </p>
                        )}
                    </>
                )}

                {empty && <p className="text-[14px] text-ink-muted">Empty note</p>}

                <p className={cn("mt-3 text-[12px] text-ink-muted opacity-0 transition-opacity group-hover:opacity-100", "max-sm:hidden")}>
                    Edited {timeAgo(note.updatedAt)}
                </p>
            </div>
        </article>
    );
}
