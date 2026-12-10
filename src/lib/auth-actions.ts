"use server";

import { signIn, signOut } from "@/auth";

/** Starts Google sign-in, then returns to `next` (an /admin page) or the dashboard. */
export async function signInWithGoogle(formData: FormData) {
  const next = String(formData.get("next") ?? "");
  const safe = next.startsWith("/admin") && !next.startsWith("//") ? next : "/admin";
  await signIn("google", { redirectTo: safe });
}

/** Ends the admin session and goes back to the sign-in page. */
export async function signOutAdmin() {
  await signOut({ redirectTo: "/login" });
}
