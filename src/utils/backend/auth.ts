import { NextResponse } from "next/server";
import { auth, isAdminEmail } from "@/auth";

/**
 * Checks, on the server, that the request comes from the admin's session (the Auth.js cookie).
 * Every admin API route calls this, so the email is checked again on each request, not only
 * at sign-in.
 */
export const verifyAdmin = async () => {
    const session = await auth();

    if (!session?.user) {
        return { error: "Not signed in", status: 401 };
    }
    if (!isAdminEmail(session.user.email)) {
        return { error: "Not authorized user!", status: 403 };
    }
    return { authorized: true as const, email: session.user.email };
};

export const createErrorResponse = (error: string, status: number) => {
    return NextResponse.json({ success: false, message: error }, { status });
};
