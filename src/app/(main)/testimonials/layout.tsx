import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Testimonials",
  description: "What clients and colleagues say about working with Sandesh Lawhale.",
  alternates: { canonical: "/testimonials" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
