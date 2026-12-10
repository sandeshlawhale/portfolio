import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Note from "@/models/Note";
import { verifyAdmin, createErrorResponse } from "@/utils/backend/auth";
import { cleanNote } from "./clean";

// Notes are private: every method here needs the admin's session.

export async function GET() {
    const auth = await verifyAdmin();
    if (auth.error) return createErrorResponse(auth.error, auth.status!);
    try {
        await connectDB();
        const notes = await Note.find().sort({ pinned: -1, updatedAt: -1 }).lean();
        return NextResponse.json({ success: true, result: notes });
    } catch (error) {
        console.error("Error fetching notes:", error instanceof Error ? error.message : error);
        return createErrorResponse("Couldn't load notes", 500);
    }
}

export async function POST(req: NextRequest) {
    const auth = await verifyAdmin();
    if (auth.error) return createErrorResponse(auth.error, auth.status!);
    try {
        await connectDB();
        const note = await Note.create(cleanNote(await req.json().catch(() => ({}))));
        return NextResponse.json({ success: true, result: note }, { status: 201 });
    } catch (error) {
        console.error("Error creating note:", error instanceof Error ? error.message : error);
        return createErrorResponse("Couldn't save the note", 500);
    }
}
