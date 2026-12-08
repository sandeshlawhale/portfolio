"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, Check } from "lucide-react";
import { toast } from "sonner";
import { trackEvent, getDeviceType } from "@/utils/api/analytics";
import { SHIFTS, useWorkShift } from "./work-shift";

const EASE = [0.16, 1, 0.3, 1] as const;

const TOPICS = [
  { value: "project", label: "A project" },
  { value: "role", label: "A job or role" },
  { value: "freelance", label: "Freelance work" },
  { value: "hi", label: "Just saying hi" },
] as const;

type Field = "name" | "email" | "message";
type Values = Record<Field, string>;

const FIELDS: Field[] = ["name", "email", "message"];
const LABELS: Record<Field, string> = { name: "Your name", email: "Email", message: "Tell me about it" };
const MAX = 2000;
const NEAR_MAX = 1800;
const EMPTY: Values = { name: "", email: "", message: "" };
/** Unsent messages are kept in this browser until they are sent or cleared. */
const DRAFT_KEY = "contact-draft";

const RULES: Record<Field, (v: string) => string> = {
  name: (v) => (v.trim() ? "" : "Tell me who you are."),
  email: (v) =>
    !v.trim()
      ? "I need an email to reply to."
      : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())
        ? ""
        : "That email doesn't look right.",
  message: (v) => (v.trim().length >= 10 ? "" : "A few more words, please (10 characters or more)."),
};

const track = (event: string) =>
  trackEvent({ type: "interaction", category: "contact", event, metadata: { device: getDeviceType() } });

/**
 * The contact form: name, email, a topic and the message.
 * - Errors show under their own field once it has been left; a failed send also lists them in a
 *   summary at the top, which takes focus and links to each field.
 * - What's typed is kept as a draft in this browser, so leaving the page loses nothing.
 * - Ctrl/⌘ + Enter in the message sends it.
 * - A hidden field and the time taken to fill the form help the server spot bots.
 * After sending, the form gives way to a "Sent." note that says when a reply is likely.
 */
export default function ContactForm() {
  const reduce = useReducedMotion();
  const shift = useWorkShift();
  const [values, setValues] = useState<Values>(EMPTY);
  const [topic, setTopic] = useState<string>(TOPICS[0].value);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [showSummary, setShowSummary] = useState(false);
  const [announce, setAnnounce] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [sentTo, setSentTo] = useState({ name: "", email: "" });
  const [draft, setDraft] = useState<"none" | "restored" | "saved">("none");
  const [mod, setMod] = useState("Ctrl");
  const startedAt = useRef(0);
  const honeypot = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const summaryRef = useRef<HTMLDivElement>(null);
  const sentRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);

  // On mount: the platform's shortcut key, the start time, and any unsent draft
  useEffect(() => {
    startedAt.current = Date.now();
    if (/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)) setMod("⌘");
    try {
      const saved = JSON.parse(localStorage.getItem(DRAFT_KEY) || "null");
      if (saved && (saved.name || saved.email || saved.message)) {
        setValues({ name: saved.name || "", email: saved.email || "", message: saved.message || "" });
        if (TOPICS.some((t) => t.value === saved.topic)) setTopic(saved.topic);
        setDraft("restored");
        // The typing happened on an earlier visit, so a quick send now is still a person
        startedAt.current = 0;
      }
    } catch {}
  }, []);

  // Keep the draft up to date while typing (a moment after the last key)
  useEffect(() => {
    if (status !== "idle") return;
    const empty = !values.name && !values.email && !values.message;
    const id = setTimeout(() => {
      try {
        if (empty) {
          localStorage.removeItem(DRAFT_KEY);
          setDraft("none");
        } else {
          localStorage.setItem(DRAFT_KEY, JSON.stringify({ ...values, topic }));
          setDraft((d) => (d === "restored" ? d : "saved"));
        }
      } catch {}
    }, 400);
    return () => clearTimeout(id);
  }, [values, topic, status]);

  useEffect(() => {
    if (status === "sent") sentRef.current?.focus({ preventScroll: true });
  }, [status]);

  const bad = FIELDS.filter((f) => errors[f]);
  // The summary only lists what is still wrong; it goes once everything is fixed
  useEffect(() => {
    if (showSummary && bad.length === 0) setShowSummary(false);
  }, [showSummary, bad.length]);

  const check = (field: Field, value: string) => {
    const msg = RULES[field](value);
    setErrors((e) => ({ ...e, [field]: msg }));
    return msg;
  };

  const change = (field: Field) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const value = e.target.value;
    setValues((v) => ({ ...v, [field]: value }));
    if (errors[field]) check(field, value); // clear the error as soon as it's fixed
  };

  const blur = (field: Field) => () => {
    if (values[field] || touched[field]) {
      setTouched((t) => ({ ...t, [field]: true }));
      const msg = check(field, values[field]);
      // Screen readers hear the new error once, from a single live region
      if (msg && msg !== errors[field]) setAnnounce(`${LABELS[field]}: ${msg}`);
    }
  };

  const goTo = (field: Field) => (e: React.MouseEvent) => {
    e.preventDefault();
    const el = document.getElementById(`contact-${field}`);
    el?.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
    el?.focus({ preventScroll: true });
  };

  const clearDraft = () => {
    try {
      localStorage.removeItem(DRAFT_KEY);
    } catch {}
    setValues(EMPTY);
    setTopic(TOPICS[0].value);
    setErrors({});
    setTouched({});
    setShowSummary(false);
    setDraft("none");
    nameRef.current?.focus();
  };

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === "sending") return;
    const next = Object.fromEntries(FIELDS.map((f) => [f, RULES[f](values[f])])) as Record<Field, string>;
    setErrors(next);
    setTouched({ name: true, email: true, message: true });
    if (FIELDS.some((f) => next[f])) {
      setShowSummary(true);
      requestAnimationFrame(() => summaryRef.current?.focus());
      return;
    }

    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          topic,
          hp: honeypot.current?.value ?? "",
          elapsed: Date.now() - startedAt.current,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "The message didn't go through.");
      try {
        localStorage.removeItem(DRAFT_KEY);
      } catch {}
      setDraft("none");
      setSentTo({ name: values.name.trim().split(/\s+/)[0], email: values.email.trim() });
      setStatus("sent");
      track("contact_form_sent");
    } catch (err) {
      setStatus("idle");
      track("contact_form_failed");
      toast.error(err instanceof Error ? err.message : "Something went wrong.", {
        description: "Your message is saved here. Try again, or copy the email address instead.",
      });
    }
  };

  // Ctrl/⌘ + Enter sends; plain Enter is a new line. Never while an IME is composing text.
  const shortcut = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key !== "Enter" || !(e.metaKey || e.ctrlKey) || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (e.nativeEvent.isComposing || e.repeat) return;
    formRef.current?.requestSubmit();
  };

  const again = () => {
    setValues(EMPTY);
    setTopic(TOPICS[0].value);
    setErrors({});
    setTouched({});
    setShowSummary(false);
    setStatus("idle");
    startedAt.current = Date.now();
    requestAnimationFrame(() => nameRef.current?.focus());
  };

  if (status === "sent") {
    const replyBy = shift ? SHIFTS[shift].replyBy : "usually within a few hours";
    return (
      <div ref={sentRef} tabIndex={-1} className="outline-none" role="status">
        <motion.span
          aria-hidden
          className="mb-7 grid size-14 place-items-center rounded-full bg-signal text-on-signal"
          initial={reduce ? false : { scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 380, damping: 18 }}
        >
          <Check className="size-6" />
        </motion.span>
        <h2 className="font-display-condensed text-[clamp(64px,9vw,160px)] font-bold uppercase leading-[0.86]">
          <span className="inline-block overflow-hidden pb-[0.05em] align-top">
            <motion.span
              className="inline-block"
              initial={reduce ? false : { y: "105%" }}
              animate={{ y: 0 }}
              transition={{ duration: 1, ease: EASE, delay: 0.12 }}
            >
              Sent.
            </motion.span>
          </span>
        </h2>
        <motion.p
          className="mt-5 max-w-[40ch] text-[clamp(18px,1.6vw,22px)] text-mutedText"
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: EASE, delay: 0.3 }}
        >
          Thanks, <span className="text-ink">{sentTo.name}</span>. I&apos;ll reply to{" "}
          <span className="text-ink">{sentTo.email}</span>, {replyBy}.
        </motion.p>
        <button
          type="button"
          onClick={again}
          className="mt-8 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-line px-5 text-sm transition-colors hover:border-ink"
        >
          Write another <ArrowRight className="size-4" aria-hidden />
        </button>
      </div>
    );
  }

  const length = values.message.length;

  const field = (name: Field, input: React.ReactNode, aside?: React.ReactNode) => (
    <div className="float-field" data-invalid={errors[name] ? "" : undefined}>
      {input}
      <label htmlFor={`contact-${name}`}>{LABELS[name]}</label>
      <span className="float-line" aria-hidden />
      <div className="flex min-h-[26px] items-start justify-between gap-4 pt-1.5">
        <span
          id={`contact-${name}-error`}
          className={`text-sm text-[var(--danger)] transition-opacity duration-300 ${
            errors[name] ? "opacity-100" : "opacity-0"
          }`}
        >
          {errors[name]}
        </span>
        {aside}
      </div>
    </div>
  );

  const props = (name: Field) => ({
    id: `contact-${name}`,
    name,
    placeholder: " ",
    value: values[name],
    onChange: change(name),
    onBlur: blur(name),
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": `contact-${name}-error`,
    disabled: status === "sending",
    required: true,
  });

  return (
    <>
      {/* Only above the form: once sent, the "Sent." note stands on its own */}
      <div className="mb-[18px] flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <p id="form-title" className="label-mono text-mutedText">
          Write a message <span className="text-[var(--field-line)]">·</span> All fields needed
        </p>
        {draft !== "none" && (
          <p className="label-mono flex items-baseline gap-2 text-mutedText">
            {draft === "restored" ? "Draft restored" : "Draft saved"}
            <span aria-hidden className="text-[var(--field-line)]">
              ·
            </span>
            <button
              type="button"
              onClick={clearDraft}
              className="cursor-pointer uppercase underline decoration-[var(--field-line)] underline-offset-4 transition-colors hover:text-ink"
            >
              Clear
            </button>
          </p>
        )}
      </div>

      {/* Errors found on blur are read out here, once */}
      <p className="sr-only" aria-live="polite">
        {announce}
      </p>

      {/* After a failed send: what to fix, each item a link to its field */}
      {showSummary && bad.length > 0 && (
        <div
          ref={summaryRef}
          role="alert"
          tabIndex={-1}
          aria-labelledby="contact-errors-title"
          className="mb-6 border-t-2 border-[var(--danger)] pt-4 outline-none"
        >
          <p id="contact-errors-title" className="label-mono text-[var(--danger)]">
            {bad.length === 1 ? "1 thing to fix" : `${bad.length} things to fix`}
          </p>
          <ul className="mt-2.5 flex flex-col gap-1.5 text-[15px]">
            {bad.map((f) => (
              <li key={f}>
                <a
                  href={`#contact-${f}`}
                  onClick={goTo(f)}
                  data-no-transition
                  className="underline decoration-[var(--field-line)] underline-offset-4 transition-colors hover:decoration-ink"
                >
                  {LABELS[f]}: {errors[f]}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      <form ref={formRef} onSubmit={submit} noValidate aria-labelledby="form-title" className="grid gap-2">
        {/* Bots fill every field; people never see this one */}
        <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label htmlFor="contact-hp">Leave this empty</label>
          <input ref={honeypot} id="contact-hp" name="hp_note" type="text" tabIndex={-1} autoComplete="off" />
        </div>

        <div className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
          {field("name", <input {...props("name")} ref={nameRef} autoComplete="name" />)}
          {field("email", <input {...props("email")} type="email" inputMode="email" autoComplete="email" />)}
        </div>

        <fieldset className="mb-1.5 mt-2">
          <legend className="label-mono mb-3.5 text-mutedText">What&apos;s it about?</legend>
          <div className="flex flex-wrap gap-2">
            {TOPICS.map((t) => (
              <label key={t.value} className="cursor-pointer">
                <input
                  type="radio"
                  name="topic"
                  value={t.value}
                  checked={topic === t.value}
                  onChange={() => setTopic(t.value)}
                  disabled={status === "sending"}
                  className="peer sr-only"
                />
                <span className="inline-flex min-h-11 items-center rounded-full border border-[var(--line-2)] px-[18px] text-[15px] transition-colors duration-300 hover:border-ink peer-checked:border-ink peer-checked:bg-ink peer-checked:text-bg peer-focus-visible:outline-2 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-signal">
                  {t.label}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        {field(
          "message",
          <textarea {...props("message")} rows={4} maxLength={MAX} onKeyDown={shortcut} />,
          <span
            className={`label-mono shrink-0 tabular-nums transition-colors ${
              length >= NEAR_MAX ? "text-signal" : "text-mutedText"
            }`}
          >
            {length >= NEAR_MAX ? `${MAX - length} left` : `${length} / ${MAX}`}
          </span>,
        )}

        <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
          <button
            type="submit"
            aria-busy={status === "sending"}
            aria-keyshortcuts="Control+Enter Meta+Enter"
            className="group/send relative inline-flex min-h-16 cursor-pointer items-center gap-3.5 overflow-hidden rounded-full bg-ink py-2.5 pl-7 pr-3 text-lg font-medium text-bg aria-busy:cursor-progress"
          >
            <span className="relative inline-block h-[1.6em] overflow-hidden">
              <span className="block transition-transform duration-500 ease-out-expo group-hover/send:-translate-y-full">
                {status === "sending" ? "Sending…" : "Send message"}
              </span>
              <span
                aria-hidden
                className="absolute inset-0 translate-y-full transition-transform duration-500 ease-out-expo group-hover/send:translate-y-0"
              >
                {status === "sending" ? "Sending…" : "Send message"}
              </span>
            </span>
            <span
              aria-hidden
              className="grid size-11 place-items-center rounded-full bg-signal text-on-signal transition-transform duration-500 ease-out-expo group-hover/send:-rotate-45"
            >
              <ArrowRight className="size-4" />
            </span>
            {status === "sending" && (
              <motion.span
                aria-hidden
                className="absolute bottom-0 left-0 h-[3px] w-full origin-left bg-signal"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 0.92 }}
                transition={{ duration: 2.4, ease: [0.76, 0, 0.24, 1] }}
              />
            )}
          </button>
          <div className="label-mono flex flex-col gap-1 text-mutedText sm:items-end">
            {/* Keyboards only: phones have no Ctrl/⌘ key */}
            <span className="hidden [@media(pointer:fine)]:inline" aria-hidden>
              <kbd className="font-mono">{mod}</kbd> + <kbd className="font-mono">Enter</kbd> to send
            </span>
            <span>No spam, no newsletter</span>
          </div>
        </div>
      </form>
    </>
  );
}
