import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "@/lib/mongodb";
import Note from "@/models/Note";
import { verifyAdmin, createErrorResponse } from "@/utils/backend/auth";
import { cleanNote } from "../clean";

type RouteParams = { params: Promise<{ id: string }> };

export async function PATCH(req: NextRequest, { params }: RouteParams) {
    const auth = await verifyAdmin();
    if (auth.error) return createErrorResponse(auth.error, auth.status!);
    const { id } = await params;
    if (!mongoose.isValidObjectId(id)) return createErrorResponse("Note not found", 404);
    try {
        await connectDB();
        const note = await Note.findByIdAndUpdate(id, cleanNote(await req.json().catch(() => ({}))), {
            new: true,
            runValidators: true,
        });
        if (!note) return createErrorResponse("Note not found", 404);
        return NextResponse.json({ success: true, result: note });
    } catch (error) {
        console.error("Error updating note:", error instanceof Error ? error.message : error);
        return createErrorResponse("Couldn't save the note", 500);
    }
}

export async function DELETE(_req: NextRequest, { params }: RouteParams) {
    const auth = await verifyAdmin();
    if (auth.error) return createErrorResponse(auth.error, auth.status!);
    const { id } = await params;
    if (!mongoose.isValidObjectId(id)) return createErrorResponse("Note not found", 404);
    try {
        await connectDB();
        const note = await Note.findByIdAndDelete(id);
        if (!note) return createErrorResponse("Note not found", 404);
        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Error deleting note:", error instanceof Error ? error.message : error);
        return createErrorResponse("Couldn't delete the note", 500);
    }
}
