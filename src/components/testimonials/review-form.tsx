"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, Check, Plus } from "lucide-react";
import { toast } from "sonner";
import { trackEvent, getDeviceType } from "@/utils/api/analytics";

const EASE = [0.16, 1, 0.3, 1] as const;

type Field = "name" | "email" | "role" | "company" | "message";
type Values = Record<Field, string>;
type Checked = "name" | "email" | "message";

const EMPTY: Values = { name: "", email: "", role: "", company: "", message: "" };
const LABELS: Record<Field, string> = {
  name: "Your name",
  email: "Email",
  role: "Your role",
  company: "Company",
  message: "Your review",
};
const OPTIONAL: Field[] = ["role", "company"];
const AUTOCOMPLETE: Partial<Record<Field, string>> = {
  name: "name",
  email: "email",
  role: "organization-title",
  company: "organization",
};
const MAX_PHOTO = 5 * 1024 * 1024;

const RULES: Record<Checked, (v: string) => string> = {
  name: (v) => (v.trim() ? "" : "What should I call you?"),
  email: (v) =>
    !v.trim()
      ? "I need an email, just in case I have a question."
      : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())
        ? ""
        : "That email doesn't look right.",
  message: (v) => (v.trim().length >= 10 ? "" : "A few more words, please."),
};
const CHECKED: Checked[] = ["name", "email", "message"];
const AGREE_ERROR = "Tick this so I can put your review up.";

const track = (event: string) =>
  trackEvent({ type: "interaction", category: "testimonials", event, metadata: { device: getDeviceType() } });

/**
 * The review form: name, email, role, company, the review, an optional photo or logo, and
 * permission to show it. A card under the form shows exactly what will go public as they type
 * (the email never does). Errors show under their own field once it has been left; after a failed
 * send, the line by the button says how many things are left and focus goes to the first one.
 */
export default function ReviewForm() {
  const reduce = useReducedMotion();
  const [values, setValues] = useState<Values>(EMPTY);
  const [agree, setAgree] = useState(false);
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoUrl, setPhotoUrl] = useState("");
  const [errors, setErrors] = useState<Partial<Record<Checked | "agree" | "image", string>>>({});
  const [touched, setTouched] = useState<Partial<Record<Checked, boolean>>>({});
  const [tried, setTried] = useState(false);
  const [announce, setAnnounce] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [firstName, setFirstName] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const sentRef = useRef<HTMLDivElement>(null);

  // The preview image lives in memory until it's replaced or the page closes
  useEffect(() => () => void (photoUrl && URL.revokeObjectURL(photoUrl)), [photoUrl]);

  useEffect(() => {
    if (status === "sent") sentRef.current?.focus({ preventScroll: true });
  }, [status]);

  const check = (field: Checked, value: string) => {
    const msg = RULES[field](value);
    setErrors((e) => ({ ...e, [field]: msg }));
    return msg;
  };

  const change = (field: Field) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const value = e.target.value;
    setValues((v) => ({ ...v, [field]: value }));
    if (field !== "role" && field !== "company" && errors[field]) check(field, value);
  };

  const blur = (field: Field) => () => {
    if (field === "role" || field === "company") return;
    if (values[field] || touched[field]) {
      setTouched((t) => ({ ...t, [field]: true }));
      const msg = check(field, values[field]);
      if (msg && msg !== errors[field]) setAnnounce(`${LABELS[field]}: ${msg}`);
    }
  };

  const pickPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const problem = !file.type.startsWith("image/")
      ? "That isn't an image. Try a JPG, PNG or WebP."
      : file.size > MAX_PHOTO
        ? "That one's over 5 MB. Try a smaller image."
        : "";
    setErrors((er) => ({ ...er, image: problem }));
    if (problem) {
      e.target.value = "";
      return;
    }
    setPhoto(file);
    setPhotoUrl(URL.createObjectURL(file));
  };

  const removePhoto = () => {
    setPhoto(null);
    setPhotoUrl("");
    setErrors((er) => ({ ...er, image: "" }));
    if (fileRef.current) {
      fileRef.current.value = "";
      fileRef.current.focus();
    }
  };

  const left = CHECKED.filter((f) => errors[f]).length + (errors.agree ? 1 : 0);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === "sending") return;
    const next = Object.fromEntries(CHECKED.map((f) => [f, RULES[f](values[f])])) as Record<Checked, string>;
    const agreeError = agree ? "" : AGREE_ERROR;
    setErrors((er) => ({ ...er, ...next, agree: agreeError }));
    setTouched({ name: true, email: true, message: true });
    setTried(true);
    const first = CHECKED.find((f) => next[f]);
    if (first || agreeError) {
      const el = document.getElementById(first ? `review-${first}` : "review-agree");
      el?.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
      el?.focus({ preventScroll: true });
      return;
    }

    setStatus("sending");
    try {
      const body = new FormData();
      body.append("name", values.name.trim());
      body.append("email", values.email.trim());
      body.append("message", values.message.trim());
      body.append("role", values.role.trim());
      body.append("company", values.company.trim());
      if (photo) body.append("image", photo);
      const res = await fetch("/api/testimonials", { method: "POST", body });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "The review didn't go through.");
      setFirstName(values.name.trim().split(/\s+/)[0]);
      setStatus("sent");
      track("testimonial_sent");
    } catch (err) {
      setStatus("idle");
      track("testimonial_failed");
      toast.error(err instanceof Error ? err.message : "Something went wrong.", {
        description: "Everything you wrote is still here. Try sending it again.",
      });
    }
  };

  if (status === "sent") {
    return (
      <div ref={sentRef} tabIndex={-1} role="status" className="outline-none">
        <motion.span
          aria-hidden
          className="mb-7 grid size-14 place-items-center rounded-full bg-signal text-on-signal"
          initial={reduce ? false : { scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 380, damping: 18 }}
        >
          <Check className="size-6" />
        </motion.span>
        <h2
          id="review-title"
          className="font-display-condensed text-[clamp(64px,9vw,160px)] font-bold uppercase leading-[0.86]"
        >
          <span className="inline-block overflow-hidden pb-[0.05em] align-top">
            <motion.span
              className="inline-block"
              initial={reduce ? false : { y: "105%" }}
              animate={{ y: 0 }}
              transition={{ duration: 1, ease: EASE, delay: 0.12 }}
            >
              Thank you.
            </motion.span>
          </span>
        </h2>
        <motion.p
          className="mt-5 max-w-[42ch] text-[clamp(18px,1.6vw,22px)] text-mutedText"
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: EASE, delay: 0.3 }}
        >
          That means a lot, <span className="text-ink">{firstName}</span>. I&apos;ll read it soon, and then it goes up
          on the wall below.
        </motion.p>
        <a
          href="#wall"
          data-no-transition
          className="mt-8 inline-flex min-h-11 items-center gap-2 rounded-full border border-line px-5 text-sm transition-colors hover:border-ink"
        >
          See the wall <span aria-hidden>↓</span>
        </a>
      </div>
    );
  }

  const sending = status === "sending";

  const field = (name: Field, textarea = false) => {
    const checked = name !== "role" && name !== "company";
    const error = checked ? errors[name as Checked] : "";
    const optional = OPTIONAL.includes(name);
    const describedBy = [name === "email" && "review-email-hint", checked && `review-${name}-error`]
      .filter(Boolean)
      .join(" ");
    const shared = {
      id: `review-${name}`,
      name,
      placeholder: " ",
      value: values[name],
      onChange: change(name),
      onBlur: blur(name),
      disabled: sending,
      required: checked,
      "aria-invalid": error ? true : undefined,
      "aria-describedby": describedBy || undefined,
    };
    return (
      <div className="float-field" data-invalid={error ? "" : undefined}>
        {textarea ? (
          <textarea {...shared} rows={4} />
        ) : (
          <input
            {...shared}
            type={name === "email" ? "email" : "text"}
            inputMode={name === "email" ? "email" : undefined}
            autoComplete={AUTOCOMPLETE[name]}
            // keeps typed text clear of the "Optional" tag
            style={optional ? { paddingRight: 84 } : undefined}
          />
        )}
        <label htmlFor={`review-${name}`}>{LABELS[name]}</label>
        {optional && (
          <span aria-hidden className="label-mono pointer-events-none absolute right-0 top-[38px] text-mutedText">
            Optional
          </span>
        )}
        <span className="float-line" aria-hidden />
        {name === "email" && (
          <span id="review-email-hint" className="block pt-2 text-sm text-mutedText">
            Only I see this.
          </span>
        )}
        <div className="min-h-[26px] pt-1.5">
          {checked && (
            <span
              id={`review-${name}-error`}
              className={`text-sm text-[var(--danger)] transition-opacity duration-300 ${error ? "opacity-100" : "opacity-0"}`}
            >
              {error}
            </span>
          )}
        </div>
      </div>
    );
  };

  const who = [values.role.trim(), values.company.trim()].filter(Boolean).join(", ");
  const note =
    tried && left > 0
      ? `${left} thing${left > 1 ? "s" : ""} to fix above`
      : tried
        ? "All good, ready to send"
        : "Takes about two minutes";

  return (
    <>
      <h2 id="review-title" className="label-mono mb-[18px] scroll-mt-28 text-mutedText">
        Write a review
      </h2>

      {/* Errors found on blur are read out here, once */}
      <p className="sr-only" aria-live="polite">
        {announce}
      </p>

      <form onSubmit={submit} noValidate aria-labelledby="review-title" className="grid gap-1">
        <div className="grid gap-x-6 gap-y-1 sm:grid-cols-2">
          {field("name")}
          {field("email")}
        </div>
        <div className="grid gap-x-6 gap-y-1 sm:grid-cols-2">
          {field("role")}
          {field("company")}
        </div>
        {field("message", true)}

        {/* Photo or logo */}
        <div className="relative mt-[18px]">
          <input
            ref={fileRef}
            id="review-image"
            type="file"
            accept="image/*"
            onChange={pickPhoto}
            disabled={sending}
            aria-describedby="review-image-error"
            className="peer sr-only"
          />
          <label
            htmlFor="review-image"
            className={`flex min-h-[72px] cursor-pointer items-center gap-4 rounded-2xl border border-dashed py-3 pl-3 pr-4 transition-colors duration-300 hover:border-ink hover:bg-surface/60 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-signal ${
              errors.image ? "border-[var(--danger)]" : "border-[var(--field-line)]"
            }`}
          >
            <span
              aria-hidden
              className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-full bg-[var(--surface-2)] text-mutedText"
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- a local preview (blob: URL), not a page image */}
              {photoUrl ? <img src={photoUrl} alt="" className="size-full object-cover" /> : <Plus className="size-5" />}
            </span>
            <span className="grid min-w-0 flex-1">
              <span className={`font-medium leading-snug ${photo ? "truncate" : ""}`}>
                {photo ? photo.name : "Add a photo or company logo"}
              </span>
              <span className="text-sm text-mutedText">
                {photo ? "Choose another to replace it" : "Shown next to your name · up to 5 MB"}
              </span>
            </span>
            {!photo && <span className="label-mono text-mutedText">Optional</span>}
          </label>
          {photo && (
            <button
              type="button"
              onClick={removePhoto}
              disabled={sending}
              className="mt-2 inline-flex min-h-11 cursor-pointer items-center px-1 text-[15px] text-mutedText underline underline-offset-[3px] transition-colors hover:text-ink"
            >
              Remove photo
            </button>
          )}
          <span id="review-image-error" aria-live="polite" className="block min-h-[22px] pt-1.5 text-sm text-[var(--danger)]">
            {errors.image}
          </span>
        </div>

        {/* What goes public, as they type (screen readers already have the fields) */}
        <div aria-hidden className="mt-6">
          <p className="label-mono mb-3 text-mutedText">How it&apos;ll look on the site</p>
          <figure className="flex flex-col gap-7 rounded-[20px] border border-line bg-surface p-[clamp(24px,2.4vw,36px)]">
            <blockquote
              className={`font-display text-[clamp(20px,1.8vw,26px)] font-medium leading-[1.18] tracking-[-0.02em] [overflow-wrap:anywhere] text-pretty ${
                values.message.trim() ? "" : "text-mutedText"
              }`}
              style={{ fontVariationSettings: '"wdth" 92' }}
            >
              <span className="text-signal">&ldquo;</span>
              {values.message.trim() || "Your review shows up here as you write it."}
              <span className="text-signal">&rdquo;</span>
            </blockquote>
            <figcaption className="flex min-w-0 items-center gap-3">
              {photoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element -- a local preview (blob: URL)
                <img src={photoUrl} alt="" className="size-11 shrink-0 rounded-full object-cover grayscale" />
              ) : (
                <span className="grid size-11 shrink-0 place-items-center rounded-full border border-line bg-bg font-display text-sm font-semibold">
                  {values.name.trim().charAt(0).toUpperCase() || "?"}
                </span>
              )}
              <span className="flex min-w-0 flex-col">
                <span className={`truncate font-medium ${values.name.trim() ? "" : "text-mutedText"}`}>
                  {values.name.trim() || "Your name"}
                </span>
                <span className="label-mono mt-0.5 truncate text-mutedText">{who || "Role, Company"}</span>
              </span>
            </figcaption>
          </figure>
        </div>

        {/* Permission to show it */}
        <div className="mt-6">
          <label className="group/agree flex cursor-pointer items-start gap-3.5 text-base text-mutedText">
            <input
              id="review-agree"
              type="checkbox"
              checked={agree}
              onChange={(e) => {
                setAgree(e.target.checked);
                if (errors.agree) setErrors((er) => ({ ...er, agree: e.target.checked ? "" : AGREE_ERROR }));
              }}
              disabled={sending}
              aria-invalid={errors.agree ? true : undefined}
              aria-describedby="review-agree-error"
              className="peer sr-only"
            />
            <span
              aria-hidden
              className={`mt-px grid size-6 shrink-0 place-items-center rounded-md border-[1.5px] text-transparent transition-colors duration-200 group-hover/agree:border-ink peer-checked:border-signal peer-checked:bg-signal peer-checked:text-on-signal peer-focus-visible:outline-2 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-signal ${
                errors.agree ? "border-[var(--danger)]" : "border-[var(--field-line)]"
              }`}
            >
              <Check className="size-3.5" strokeWidth={3} />
            </span>
            <span>I&apos;m happy for this review to be shown publicly on Sandesh&apos;s site.</span>
          </label>
          <span id="review-agree-error" className="ml-[38px] block min-h-[22px] pt-1.5 text-sm text-[var(--danger)]">
            {errors.agree}
          </span>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-4">
          <button
            type="submit"
            aria-busy={sending}
            className="group/send relative inline-flex min-h-16 cursor-pointer items-center gap-3.5 overflow-hidden rounded-full bg-ink py-2.5 pl-7 pr-3 text-lg font-medium text-bg aria-busy:cursor-progress"
          >
            <span className="relative inline-block h-[1.6em] overflow-hidden">
              <span className="block transition-transform duration-500 ease-out-expo group-hover/send:-translate-y-full">
                {sending ? "Sending…" : "Send review"}
              </span>
              <span
                aria-hidden
                className="absolute inset-0 translate-y-full transition-transform duration-500 ease-out-expo group-hover/send:translate-y-0"
              >
                {sending ? "Sending…" : "Send review"}
              </span>
            </span>
            <span
              aria-hidden
              className="grid size-11 place-items-center rounded-full bg-signal text-on-signal transition-transform duration-500 ease-out-expo group-hover/send:-rotate-45"
            >
              <ArrowRight className="size-4" />
            </span>
            {sending && (
              <motion.span
                aria-hidden
                className="absolute bottom-0 left-0 h-[3px] w-full origin-left bg-signal"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 0.92 }}
                transition={{ duration: 2.4, ease: [0.76, 0, 0.24, 1] }}
              />
            )}
          </button>
          <span
            role="status"
            className={`label-mono transition-colors ${tried && left > 0 ? "text-[var(--danger)]" : "text-mutedText"}`}
          >
            {sending ? "Sending…" : note}
          </span>
        </div>
      </form>
    </>
  );
}
