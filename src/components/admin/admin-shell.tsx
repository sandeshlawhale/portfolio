"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, LogOut } from "lucide-react";
import { adminNavItems } from "@/constants/admin-nav";
import { signOutAdmin } from "@/lib/auth-actions";
import ThemeToggle from "@/components/theme/theme-toggle";
import { cn } from "@/lib/utils";

const isCurrent = (pathname: string, href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(`${href}/`);

/**
 * Frame for every admin page. Large screens get a sidebar; phones get a slim top bar and a
 * tab bar at the bottom within thumb reach. The tab bar steps aside on add/edit pages, where
 * the form's own Cancel/Save bar takes the bottom of the screen.
 */
export default function AdminShell({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const editing = /\/(add|edit)$/.test(pathname);

    return (
        <div className="min-h-svh bg-bg text-ink">
            {/* Sidebar, large screens */}
            <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-line px-4 py-6 lg:flex">
                <Link href="/admin" className="flex min-h-11 items-center gap-3 px-3">
                    <span className="font-display-condensed text-[26px] font-bold leading-none">SL°</span>
                    <span className="label-mono text-ink-muted">Admin</span>
                </Link>

                <nav aria-label="Admin" className="mt-8">
                    <ul className="flex flex-col gap-1">
                        {adminNavItems.map((item) => {
                            const on = isCurrent(pathname, item.href);
                            return (
                                <li key={item.id}>
                                    <Link
                                        href={item.href}
                                        aria-current={on ? "page" : undefined}
                                        className={cn(
                                            "relative flex min-h-11 items-center gap-3 rounded-xl px-3 text-[15px] transition-colors",
                                            on ? "bg-surface font-medium text-ink" : "text-ink-muted hover:bg-surface hover:text-ink"
                                        )}
                                    >
                                        {on && <span aria-hidden className="absolute inset-y-2.5 left-0 w-[3px] rounded-full bg-signal" />}
                                        <item.icon aria-hidden className="size-[18px]" />
                                        {item.title}
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                </nav>

                <div className="mt-auto flex flex-col gap-1 border-t border-line pt-4">
                    <Link
                        href="/"
                        className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-[15px] text-ink-muted transition-colors hover:bg-surface hover:text-ink"
                    >
                        <ArrowUpRight aria-hidden className="size-[18px]" />
                        View site
                    </Link>
                    <form action={signOutAdmin}>
                        <button
                            type="submit"
                            className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-[15px] text-ink-muted transition-colors hover:bg-surface hover:text-ink cursor-pointer"
                        >
                            <LogOut aria-hidden className="size-[18px]" />
                            Sign out
                        </button>
                    </form>
                    <div className="mt-2 flex items-center justify-between px-3">
                        <span className="label-mono text-ink-muted">Theme</span>
                        <ThemeToggle className="text-ink-muted hover:text-ink" />
                    </div>
                </div>
            </aside>

            {/* Top bar, phones and tablets */}
            <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-bg/95 pl-4 pr-2 backdrop-blur lg:hidden">
                <Link href="/admin" className="flex min-h-11 items-center gap-2.5">
                    <span className="font-display-condensed text-[22px] font-bold leading-none">SL°</span>
                    <span className="label-mono text-ink-muted">Admin</span>
                </Link>
                <div className="flex items-center gap-1">
                    <Link
                        href="/"
                        aria-label="View site"
                        title="View site"
                        className="inline-flex size-11 items-center justify-center rounded-full text-ink-muted transition-colors hover:text-ink"
                    >
                        <ArrowUpRight aria-hidden className="size-[18px]" />
                    </Link>
                    <ThemeToggle className="border-transparent text-ink-muted hover:border-transparent hover:text-ink" />
                    <form action={signOutAdmin}>
                        <button
                            type="submit"
                            aria-label="Sign out"
                            title="Sign out"
                            className="inline-flex size-11 items-center justify-center rounded-full text-ink-muted transition-colors hover:text-ink cursor-pointer"
                        >
                            <LogOut aria-hidden className="size-[18px]" />
                        </button>
                    </form>
                </div>
            </header>

            <main className="lg:pl-60">
                <div
                    className={cn(
                        "mx-auto w-full max-w-6xl px-4 pt-6 md:px-8 lg:pt-12",
                        // room for the tab bar on phones; forms end with their own sticky bar
                        editing ? "pb-0" : "pb-[calc(88px+env(safe-area-inset-bottom))] lg:pb-16"
                    )}
                >
                    {children}
                </div>
            </main>

            {/* Tab bar, phones and tablets */}
            {!editing && (
                <nav
                    aria-label="Admin"
                    className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-bg/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
                >
                    <ul className="mx-auto grid max-w-xl grid-cols-6">
                        {adminNavItems.map((item) => {
                            const on = isCurrent(pathname, item.href);
                            return (
                                <li key={item.id}>
                                    <Link
                                        href={item.href}
                                        aria-current={on ? "page" : undefined}
                                        className={cn(
                                            "flex min-h-[60px] flex-col items-center justify-center gap-1 text-[11.5px] tracking-tight transition-colors",
                                            on ? "font-medium text-ink" : "text-ink-muted"
                                        )}
                                    >
                                        <span
                                            className={cn(
                                                "flex h-7 w-11 items-center justify-center rounded-full transition-colors",
                                                on && "bg-surface-2"
                                            )}
                                        >
                                            <item.icon aria-hidden className={cn("size-[19px]", on && "text-signal")} />
                                        </span>
                                        {item.title}
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                </nav>
            )}
        </div>
    );
}
