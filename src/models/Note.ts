import mongoose, { Schema, Document } from "mongoose";

/** A private note for the admin: a title and either free text or a checklist. Never shown on the site. */
export interface INoteItem {
    text: string;
    done: boolean;
}

export interface INote extends Document {
    title: string;
    kind: "text" | "list";
    text: string;
    items: INoteItem[];
    pinned: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const NoteItemSchema = new Schema<INoteItem>(
    {
        text: { type: String, default: "", maxlength: 1000 },
        done: { type: Boolean, default: false },
    },
    { _id: true }
);

const NoteSchema = new Schema<INote>(
    {
        title: { type: String, default: "", trim: true, maxlength: 200 },
        kind: { type: String, enum: ["text", "list"], default: "text" },
        text: { type: String, default: "", maxlength: 20000 },
        items: { type: [NoteItemSchema], default: [] },
        pinned: { type: Boolean, default: false },
    },
    { timestamps: true }
);

const Note = mongoose.models.Note || mongoose.model<INote>("Note", NoteSchema);

export default Note;
