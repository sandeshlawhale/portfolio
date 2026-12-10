// Calls the admin-only notes API. Same-origin paths, so the session cookie always goes along.

export type NoteItem = { _id?: string; text: string; done: boolean };
export type Note = {
    _id: string;
    title: string;
    kind: "text" | "list";
    text: string;
    items: NoteItem[];
    pinned: boolean;
    createdAt: string;
    updatedAt: string;
};
export type NoteDraft = Pick<Note, "title" | "kind" | "text" | "items" | "pinned">;

async function call<T>(url: string, init?: RequestInit): Promise<T> {
    const res = await fetch(url, {
        cache: "no-store",
        ...init,
        headers: init?.body ? { "Content-Type": "application/json" } : undefined,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || "Something went wrong");
    return data.result as T;
}

export const getNotes = () => call<Note[]>("/api/notes");
export const createNote = (note: Partial<NoteDraft>) =>
    call<Note>("/api/notes", { method: "POST", body: JSON.stringify(note) });
export const updateNote = (id: string, note: Partial<NoteDraft>) =>
    call<Note>(`/api/notes/${id}`, { method: "PATCH", body: JSON.stringify(note) });
export const deleteNote = (id: string) => call<void>(`/api/notes/${id}`, { method: "DELETE" });
