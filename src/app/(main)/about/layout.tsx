import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About",
  description: "About Sandesh Lawhale: background, experience and current work as a full-stack web developer.",
  alternates: { canonical: "/about" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
