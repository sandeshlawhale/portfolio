import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Skills",
  description: "The languages, frameworks and tools Sandesh Lawhale uses to build full-stack web applications.",
  alternates: { canonical: "/skills" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
