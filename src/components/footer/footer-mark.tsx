"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/** The SL° mark, as in the top bar: on the home page it glides back up to the hero, elsewhere it goes home. */
export default function FooterMark() {
  const onHome = usePathname() === "/";
  return (
    <Link
      href={onHome ? "#top" : "/"}
      className="w-fit font-display text-xl font-extrabold normal-case leading-6 tracking-[-0.02em] transition-colors hover:text-signal"
    >
      SL°<span className="sr-only"> Sandesh Lawhale, home</span>
    </Link>
  );
}
