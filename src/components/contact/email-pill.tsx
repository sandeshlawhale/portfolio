"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";
import { MyData } from "@/constants/data";
import { trackEvent, getDeviceType } from "@/utils/api/analytics";

/** The orange pill that copies the email address (falls back to opening the mail app). */
export default function EmailPill() {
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
    <button
      type="button"
      onClick={copy}
      className="inline-flex min-h-[60px] max-w-full cursor-pointer items-center gap-3 rounded-full bg-signal px-6 text-[clamp(16px,1.6vw,22px)] font-medium text-on-signal transition-transform duration-500 ease-out-expo hover:scale-[1.03]"
    >
      <span className="truncate">{MyData.email}</span>
      {copied ? <Check className="size-5 shrink-0" aria-hidden /> : <Copy className="size-5 shrink-0" aria-hidden />}
      <span className="sr-only">{copied ? "Copied" : "Copy email address"}</span>
    </button>
  );
}
