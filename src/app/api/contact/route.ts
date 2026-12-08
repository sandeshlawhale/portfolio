import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

const TOPICS: Record<string, string> = {
    project: "A project",
    role: "A job or role",
    freelance: "Freelance work",
    hi: "Just saying hi",
};

/*
 * Spam guards. A bot that fills the hidden "hp" field, or sends the form faster than a person
 * could type it, gets a normal "sent" answer but no email goes out. Each visitor can also send
 * only a few messages an hour. The count lives in this server instance's memory, so it is a
 * speed bump rather than a hard limit, which is enough for a contact form.
 */
const MIN_FILL_MS = 2000;
const LIMIT = 5;
const WINDOW_MS = 60 * 60 * 1000;
const sends = new Map<string, number[]>();

function overLimit(ip: string) {
    const now = Date.now();
    const recent = (sends.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
    if (recent.length >= LIMIT) {
        sends.set(ip, recent);
        return true;
    }
    recent.push(now);
    sends.set(ip, recent);
    // Forget visitors who have gone quiet, so the map stays small
    if (sends.size > 500) for (const [k, v] of sends) if (v.every((t) => now - t >= WINDOW_MS)) sends.delete(k);
    return false;
}

/** What visitors type goes into an HTML email, so it is escaped first. */
const escape = (value: string) =>
    value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const name = typeof body.name === "string" ? body.name.trim() : "";
        const email = typeof body.email === "string" ? body.email.trim() : "";
        const message = typeof body.message === "string" ? body.message.trim() : "";
        // Optional: older clients send no topic
        const topic = typeof body.topic === "string" ? TOPICS[body.topic] : undefined;

        // Looks like a bot: answer as if it worked, send nothing
        const tooFast = typeof body.elapsed === "number" && body.elapsed < MIN_FILL_MS;
        if ((typeof body.hp === "string" && body.hp.trim() !== "") || tooFast) {
            return NextResponse.json({ success: true, message: "Email sent successfully!" }, { status: 200 });
        }

        if (!name || !email || !message) {
            return NextResponse.json(
                { success: false, message: "Missing required fields" },
                { status: 400 }
            );
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || message.length > 2000 || name.length > 200) {
            return NextResponse.json(
                { success: false, message: "Please check your email address and message." },
                { status: 400 }
            );
        }

        const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || req.headers.get("x-real-ip") || "unknown";
        if (overLimit(ip)) {
            return NextResponse.json(
                { success: false, message: "That's a lot of messages for one hour. Please try again later." },
                { status: 429 }
            );
        }

        const { data, error } = await resend.emails.send({
            from: "portfolio@resend.dev",
            to: process.env.ADMIN_EMAIL || "sandeshlawhale@gmail.com",
            replyTo: email,
            subject: `[Portfolio] ${topic ? `${topic}: ` : ""}New message from ${name.replace(/\s+/g, " ")}`,
            html: `<div style="background-color:#f6f9fc;padding:40px 10px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
                    <div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:8px;overflow:hidden;border:1px solid #e5e7eb;">
                    <div style="padding:15px;">
                        <div style="border-radius:6px;margin-bottom:20px;">
                        <p style="margin:0 0 8px 0;font-size:14px;">
                            <strong>Name:</strong> ${escape(name)}
                        </p>
                        <p style="margin:0 0 8px 0;font-size:14px;">
                            <strong>Email:</strong> ${escape(email)}
                        </p>${topic ? `
                        <p style="margin:0 0 8px 0;font-size:14px;">
                            <strong>About:</strong> ${topic}
                        </p>` : ""}
                        <p style="margin:0;font-size:14px;">
                            <strong>Received:</strong> ${new Date().toLocaleString()}
                        </p>
                        </div>
                        <div>
                        <p style="margin:0 0 4px 0;font-weight:600;color:#111827;font-size:14px;">
                            Message
                        </p>
                        <div style="background:#ffffff;border:1px solid #e5e7eb;padding:10px;border-radius:6px;font-size:14px;color:#374151;white-space:pre-wrap;">${escape(message)}</div>
                        </div>
                    </div>
                    <div style="background:#f9fafb;padding:10px 10px;text-align:center;font-size:12px;color:#9ca3af;">
                        © ${new Date().getFullYear()} Sandesh Lawhale — Portfolio Contact System
                    </div>
                    </div>
                </div>`,
        });

        if (error) {
            console.error("Resend error:", error);
            return NextResponse.json(
                { success: false, message: "Failed to send email" },
                { status: 500 }
            );
        }

        return NextResponse.json(
            { success: true, message: "Email sent successfully!", data },
            { status: 200 }
        );
    } catch (error: unknown) {
        const errorMessage = error instanceof Error ? error.message : "Unknown error";
        console.error("Contact API error:", errorMessage);
        return NextResponse.json(
            { success: false, message: "Server error during contact form submission" },
            { status: 500 }
        );
    }
}
