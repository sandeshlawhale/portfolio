"use client";

import { useEffect } from "react";
import { useFormStatus } from "react-dom";
import { useAppContext } from "@/context/AppContext";
import { signInWithGoogle } from "@/lib/auth-actions";

/**
 * The Google sign-in button, in Google's own dark (night) and light (day) styles with its
 * four-colour mark. It's a form posting to a server action, so it works before scripts load;
 * once pressed it shows a spinner and "Opening Google…" until the browser leaves for Google.
 */
export default function GoogleSignIn({ next, retry }: { next: string; retry: boolean }) {
  const { setDataLoaded } = useAppContext();

  useEffect(() => {
    setDataLoaded(true);
    // Coming back with the browser's Back button can restore the page mid-"Opening Google…":
    // reload it so the button is usable again.
    const onShow = (e: PageTransitionEvent) => e.persisted && window.location.reload();
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, [setDataLoaded]);

  return (
    <form action={signInWithGoogle}>
      <input type="hidden" name="next" value={next} />
      <SubmitButton label={retry ? "Try again with Google" : "Continue with Google"} />
    </form>
  );
}

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();

  return (
    <>
      <button
        type="submit"
        disabled={pending}
        aria-busy={pending || undefined}
        className="flex h-14 w-full cursor-pointer items-center justify-center gap-3 rounded-full border border-[#8e918f] bg-[#131314] px-6 text-[16px] font-medium text-[#e3e3e3] transition-[background-color,transform] duration-200 hover:bg-[#1f1f20] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal focus-visible:ring-offset-4 focus-visible:ring-offset-bg active:scale-[0.985] disabled:cursor-progress day:border-[#747775] day:bg-white day:text-[#1f1f1f] day:hover:bg-[#f2f2f2]"
      >
        {pending ? <Spinner /> : <GoogleMark />}
        {pending ? "Opening Google…" : label}
      </button>
      <span className="sr-only" aria-live="polite">
        {pending ? "Opening Google sign-in" : ""}
      </span>
    </>
  );
}

const GoogleMark = () => (
  <svg viewBox="0 0 48 48" className="size-5 shrink-0" aria-hidden>
    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
  </svg>
);

const Spinner = () => (
  <span
    aria-hidden
    className="size-5 shrink-0 animate-spin rounded-full border-2 border-current border-r-transparent opacity-80 motion-reduce:animate-none"
  />
);
