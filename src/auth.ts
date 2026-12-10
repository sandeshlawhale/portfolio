import NextAuth from "next-auth";
import Google from "next-auth/providers/google";

/**
 * Admin sign-in. Google is the only way in, and only the Google account in ADMIN_EMAIL is let
 * through: anyone else is turned back at sign-in, before a session exists. The session is an
 * encrypted JWT in an httpOnly cookie (no database). It lasts 7 days and each visit renews it,
 * at most once a day, so an admin who keeps using the site stays signed in and one who stops
 * is signed out after a week.
 *
 * Needs AUTH_SECRET, AUTH_GOOGLE_ID, AUTH_GOOGLE_SECRET and ADMIN_EMAIL in the environment.
 */

const DAY = 24 * 60 * 60;

/** Whether an email is the admin's, ignoring case and stray spaces. */
export function isAdminEmail(email?: string | null) {
  const admin = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  return Boolean(admin && email && email.trim().toLowerCase() === admin);
}

export const {
  handlers: { GET, POST },
  auth,
  signIn,
  signOut,
} = NextAuth({
  providers: [Google],
  session: { strategy: "jwt", maxAge: 7 * DAY, updateAge: DAY },
  // Errors (a refused account included) come back to the sign-in page as ?error=…
  pages: { signIn: "/login", error: "/login" },
  callbacks: {
    // Only the admin's Google account, and only once Google has verified its email
    signIn({ account, profile }) {
      return account?.provider === "google" && profile?.email_verified === true && isAdminEmail(profile.email);
    },
    // Used by the middleware: the /admin pages need the admin's session
    authorized({ auth: session }) {
      return isAdminEmail(session?.user?.email);
    },
  },
});
