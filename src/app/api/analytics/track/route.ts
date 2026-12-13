import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Analytics from "@/models/Analytics";

/*
 * Public endpoint: every visitor's browser posts here, so nothing in the body is trusted.
 * Only the known fields are kept, each one checked for type, shape and length, and anything
 * else is dropped before it reaches MongoDB.
 */

const MAX_BODY_BYTES = 2048;
const MAX_DURATION_SECONDS = 24 * 60 * 60;

// Lowercase names like "home", "individual_project", "project_view_clicked"
const NAME = /^[a-z0-9_-]{1,50}$/;
// Project slugs or ids
const SUB_CATEGORY = /^[A-Za-z0-9_-]{1,100}$/;
// Random id from the visitor's browser (a UUID, or a shorter fallback)
const VISITOR_ID = /^[A-Za-z0-9-]{8,64}$/;
const TYPES = new Set(["view", "interaction"]);
const DEVICES = new Set(["desktop", "tablet", "mobile"]);

/*
 * Rate limit per visitor. The count lives in this server instance's memory, so it is a speed
 * bump against floods rather than a hard limit. Normal browsing sends a few events a minute.
 */
const LIMIT = 60;
const WINDOW_MS = 60 * 1000;
const hits = new Map<string, number[]>();

function overLimit(ip: string) {
    const now = Date.now();
    const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
    if (recent.length >= LIMIT) {
        hits.set(ip, recent);
        return true;
    }
    recent.push(now);
    hits.set(ip, recent);
    // Forget visitors who have gone quiet, so the map stays small
    if (hits.size > 1000) for (const [k, v] of hits) if (v.every((t) => now - t >= WINDOW_MS)) hits.delete(k);
    return false;
}

const optionalString = (value: unknown, pattern: RegExp) =>
    value === undefined || value === null ? undefined : typeof value === "string" && pattern.test(value) ? value : null;

type CleanEvent = {
    type: "view" | "interaction";
    category: string;
    subCategory?: string;
    event?: string;
    metadata: { device?: string; browser?: string; os?: string };
    duration: number;
    visitorId?: string;
};

/** Returns the event with only the allowed fields, or null if anything is malformed. */
function parseEvent(body: unknown): CleanEvent | null {
    if (!body || typeof body !== "object" || Array.isArray(body)) return null;
    const b = body as Record<string, unknown>;

    if (typeof b.type !== "string" || !TYPES.has(b.type)) return null;
    if (typeof b.category !== "string" || !NAME.test(b.category)) return null;

    const subCategory = optionalString(b.subCategory, SUB_CATEGORY);
    const event = optionalString(b.event, NAME);
    const visitorId = optionalString(b.visitorId, VISITOR_ID);
    if (subCategory === null || event === null || visitorId === null) return null;

    let duration = 0;
    if (b.duration !== undefined && b.duration !== null) {
        if (typeof b.duration !== "number" || !Number.isFinite(b.duration) || b.duration < 0) return null;
        duration = Math.min(Math.round(b.duration), MAX_DURATION_SECONDS);
    }

    const metadata: CleanEvent["metadata"] = {};
    if (b.metadata !== undefined && b.metadata !== null) {
        if (typeof b.metadata !== "object" || Array.isArray(b.metadata)) return null;
        const m = b.metadata as Record<string, unknown>;
        if (m.device !== undefined) {
            if (typeof m.device !== "string" || !DEVICES.has(m.device)) return null;
            metadata.device = m.device;
        }
        // User agent strings vary too much for a pattern, so they are only typed and trimmed
        if (typeof m.browser === "string") metadata.browser = m.browser.slice(0, 300);
        if (typeof m.os === "string") metadata.os = m.os.slice(0, 100);
    }

    return {
        type: b.type as CleanEvent["type"],
        category: b.category,
        subCategory,
        event,
        metadata,
        duration,
        visitorId,
    };
}

const reply = (status: number, message?: string) =>
    NextResponse.json(message ? { success: status < 300, message } : { success: true }, { status });

export async function POST(req: NextRequest) {
    try {
        const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || req.headers.get("x-real-ip") || "unknown";
        if (overLimit(ip)) return reply(429, "Too many requests");

        const raw = await req.text();
        if (raw.length > MAX_BODY_BYTES) return reply(413, "Invalid event");

        let body: unknown;
        try {
            body = JSON.parse(raw);
        } catch {
            return reply(400, "Invalid event");
        }

        const clean = parseEvent(body);
        if (!clean) return reply(400, "Invalid event");

        await connectDB();
        await Analytics.create(clean);

        return reply(201);
    } catch (error: unknown) {
        // Details stay in the server log, never in the response
        console.error("Error tracking event:", error);
        return reply(500, "Failed to track event");
    }
}
