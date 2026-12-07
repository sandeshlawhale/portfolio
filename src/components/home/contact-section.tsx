"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Copy } from "lucide-react";
import { toast } from "sonner";
import { MyData } from "@/constants/data";
import { trackEvent, getDeviceType } from "@/utils/api/analytics";
import Fadeup from "@/components/ui/fadeup";
import NightSkyline from "./night-skyline";

/**
 * Closing call to action: big line, copy-email pill, link to the contact form, and a skyline
 * whose windows follow the time in Nagpur. The skyline stands on the section's bottom edge,
 * which on the home page is the footer's divider line (the footer drops its top margin there).
 */
export default function ContactSection() {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    trackEvent({ type: "interaction", category: "contact", event: "email_copied", metadata: { device: getDeviceType() } });
    try {
      await navigator.clipboard.writeText(MyData.email);
      setCopied(true);
      toast.success("Email copied");
      setTimeout(() => setCopied(false), 2500);
    } catch {
      window.location.href = `mailto:${MyData.email}`;
    }
  };

  return (
    <section id="contact" aria-labelledby="contact-title" className="px-gutter relative w-full border-t border-line pt-[clamp(80px,12vw,160px)] md:pb-24">
      <Fadeup>
        <h2
          id="contact-title"
          className="font-display-condensed mb-10 text-[clamp(52px,10vw,180px)] font-bold uppercase leading-[0.86] md:tracking-[-0.015em] md:[--word-gap:0.02em]"
        >
          Got an idea?
          <br />
          Let&apos;s <span className="text-signal">build</span> it.
        </h2>
      </Fadeup>
      <Fadeup delay={0.1}>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={copy}
            className="inline-flex min-h-[60px] items-center gap-3 rounded-full bg-signal px-6 text-[clamp(16px,1.6vw,22px)] font-medium text-on-signal transition-transform duration-500 ease-out-expo hover:scale-[1.03] cursor-pointer"
          >
            {MyData.email}
            {copied ? <Check className="size-5" aria-hidden /> : <Copy className="size-5" aria-hidden />}
            <span className="sr-only">{copied ? "Copied" : "Copy email address"}</span>
          </button>
          <Link
            href="/contact"
            className="inline-flex min-h-[60px] items-center gap-2 rounded-full border border-line px-6 transition-colors hover:border-ink"
          >
            Write me a message <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
      </Fadeup>

      <NightSkyline className="mt-14 md:absolute md:bottom-0 md:right-[clamp(20px,4vw,56px)] md:mt-0 md:w-[min(46%,760px)]" />
    </section>
  );
}
