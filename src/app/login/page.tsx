import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, CircleAlert } from "lucide-react";
import { auth, isAdminEmail } from "@/auth";
import GoogleSignIn from "@/components/login/google-sign-in";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false, follow: false },
};

// What Auth.js's ?error= codes mean here, in the site's voice
const ERRORS: Record<string, { title: string; body: string }> = {
  AccessDenied: {
    title: "That account can't sign in here.",
    body: "Only the site owner's Google account has access. Try again with that account.",
  },
  Configuration: {
    title: "Sign-in isn't set up on this server.",
    body: "The Google sign-in keys are missing or wrong. Add them to the environment and try again.",
  },
};
const FALLBACK_ERROR = {
  title: "Sign-in didn't finish.",
  body: "Google sign-in was cancelled or failed. Try again.",
};

/** The /admin page to return to after signing in: only an /admin path on this site, else the dashboard. */
function adminPath(callbackUrl?: string) {
  if (!callbackUrl) return "/admin";
  try {
    const url = new URL(callbackUrl, "http://site.local");
    const path = url.pathname + url.search;
    return url.pathname === "/admin" || url.pathname.startsWith("/admin/") ? path : "/admin";
  } catch {
    return "/admin";
  }
}

/**
 * The admin's way in: one "Continue with Google" button. A "Staff only" door sign in the
 * site's big condensed type says what this page is; it follows the visitor's day/night theme.
 */
export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; callbackUrl?: string }>;
}) {
  const { error, callbackUrl } = await searchParams;
  const next = adminPath(callbackUrl);

  // Already signed in as the admin: nothing to do here
  const session = await auth();
  if (isAdminEmail(session?.user?.email)) redirect(next);

  const problem = error ? (ERRORS[error] ?? FALLBACK_ERROR) : null;

  return (
    <main id="content" className="flex min-h-svh flex-col bg-bg px-gutter text-ink">
      <header className="label-mono flex min-h-11 items-center justify-between gap-4 pt-6 text-mutedText">
        <Link href="/" className="font-display text-xl font-extrabold normal-case tracking-[-0.02em] text-ink">
          SL°<span className="sr-only"> Sandesh Lawhale, home</span>
        </Link>
        <Link href="/" className="group inline-flex min-h-11 items-center gap-2 transition-colors hover:text-ink">
          <ArrowLeft className="size-3.5 transition-transform duration-300 group-hover:-translate-x-1" aria-hidden />
          Back to site
        </Link>
      </header>

      <section aria-labelledby="signin-title" className="flex flex-1 flex-col justify-center py-[clamp(48px,8vh,96px)]">
        <p className="label-mono text-mutedText">Admin · Sign in</p>
        <h1
          id="signin-title"
          className="font-display-condensed mt-[clamp(16px,2.5vw,28px)] text-[clamp(72px,14vw,232px)] font-bold uppercase leading-[0.86]"
        >
          Staff <span className="text-signal">only</span>
        </h1>

        <div className="mt-[clamp(32px,5vw,64px)] grid gap-x-12 gap-y-8 border-t border-line pt-8 md:grid-cols-[minmax(0,1fr)_minmax(0,400px)]">
          <p className="max-w-[46ch] text-[17px] leading-relaxed text-mutedText">
            This is where I edit the site: projects, work, the résumé and reviews. Only my Google account can sign
            in; any other account is turned away.
          </p>

          <div>
            {problem && (
              <div
                role="alert"
                className="mb-5 flex gap-3 rounded-xl border border-[var(--danger)]/40 bg-[var(--danger)]/[0.07] p-4 text-[15px] leading-snug"
              >
                <CircleAlert className="mt-0.5 size-[18px] shrink-0 text-[var(--danger)]" aria-hidden />
                <p>
                  <span className="font-medium text-ink">{problem.title}</span>{" "}
                  <span className="text-mutedText">{problem.body}</span>
                </p>
              </div>
            )}

            <GoogleSignIn next={next} retry={Boolean(problem)} />

            <p className="label-mono mt-4 text-mutedText">Stays signed in for 7 days</p>
          </div>
        </div>
      </section>
    </main>
  );
}
