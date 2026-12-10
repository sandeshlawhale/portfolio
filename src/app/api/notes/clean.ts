// Keeps only the fields a note can have, with sane limits, from an untrusted request body.
export type NoteInput = {
    title?: string;
    kind?: "text" | "list";
    text?: string;
    items?: { text: string; done: boolean }[];
    pinned?: boolean;
};

export function cleanNote(body: unknown): NoteInput {
    const b = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;
    const out: NoteInput = {};
    if (typeof b.title === "string") out.title = b.title.slice(0, 200);
    if (b.kind === "text" || b.kind === "list") out.kind = b.kind;
    if (typeof b.text === "string") out.text = b.text.slice(0, 20000);
    if (Array.isArray(b.items)) {
        out.items = b.items.slice(0, 300).map((i) => {
            const it = (i && typeof i === "object" ? i : {}) as Record<string, unknown>;
            return { text: typeof it.text === "string" ? it.text.slice(0, 1000) : "", done: it.done === true };
        });
    }
    if (typeof b.pinned === "boolean") out.pinned = b.pinned;
    return out;
}
