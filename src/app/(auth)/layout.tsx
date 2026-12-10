import type { Metadata } from "next";
import AdminShell from "@/components/admin/admin-shell";

export const metadata: Metadata = {
    title: "Admin",
    robots: { index: false, follow: false },
};

// The admin follows the visitor's day/night theme, like the rest of the site
export default function AuthLayout({ children }: { children: React.ReactNode }) {
    return <AdminShell>{children}</AdminShell>;
}
