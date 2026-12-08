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

const MAX = 2000;
const EMPTY: Values = { name: "", email: "", message: "" };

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

/**
 * The contact form: name, email, a topic and the message. Errors show under their own field
 * once it has been left or the form is sent. After sending, the form gives way to a "Sent."
 * note that says when a reply is likely, from the current shift.
 */
export default function ContactForm() {
  const reduce = useReducedMotion();
  const shift = useWorkShift();
  const [values, setValues] = useState<Values>(EMPTY);
  const [topic, setTopic] = useState<string>(TOPICS[0].value);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [sentTo, setSentTo] = useState({ name: "", email: "" });
  const sentRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (status === "sent") sentRef.current?.focus({ preventScroll: true });
  }, [status]);

  const check = (field: Field, value: string) => {
    const msg = RULES[field](value);
    setErrors((e) => ({ ...e, [field]: msg }));
    return !msg;
  };

  const change = (field: Field) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const value = e.target.value;
    setValues((v) => ({ ...v, [field]: value }));
    if (errors[field]) check(field, value); // clear the error as soon as it's fixed
  };

  const blur = (field: Field) => () => {
    if (values[field] || touched[field]) {
      setTouched((t) => ({ ...t, [field]: true }));
      check(field, values[field]);
    }
  };

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === "sending") return;
    const fields: Field[] = ["name", "email", "message"];
    const next = Object.fromEntries(fields.map((f) => [f, RULES[f](values[f])])) as Record<Field, string>;
    setErrors(next);
    setTouched({ name: true, email: true, message: true });
    const firstBad = fields.find((f) => next[f]);
    if (firstBad) {
      document.getElementById(`contact-${firstBad}`)?.focus();
      return;
    }

    setStatus("sending");
    trackEvent({
      type: "interaction",
      category: "contact",
      event: "contact_form_submitted",
      metadata: { device: getDeviceType() },
    });
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, topic }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "The message didn't go through.");
      setSentTo({
        name: values.name.trim().split(/\s+/)[0],
        email: values.email.trim(),
      });
      setStatus("sent");
    } catch (err) {
      setStatus("idle");
      toast.error(err instanceof Error ? err.message : "Something went wrong.", {
        description: "Please try again, or copy the email address instead.",
      });
    }
  };

  const again = () => {
    setValues(EMPTY);
    setTopic(TOPICS[0].value);
    setErrors({});
    setTouched({});
    setStatus("idle");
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

  const field = (name: Field, label: string, input: React.ReactNode) => (
    <div className="float-field" data-invalid={errors[name] ? "" : undefined}>
      {input}
      <label htmlFor={`contact-${name}`}>{label}</label>
      <span className="float-line" aria-hidden />
      <span
        id={`contact-${name}-error`}
        className={`block min-h-[22px] pt-1.5 text-sm text-[var(--danger)] transition-opacity duration-300 ${
          errors[name] ? "opacity-100" : "opacity-0"
        }`}
      >
        {errors[name]}
      </span>
    </div>
  );

  const aria = (name: Field) => ({
    id: `contact-${name}`,
    name,
    placeholder: " ",
    value: values[name],
    onChange: change(name),
    onBlur: blur(name),
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": `contact-${name}-error`,
    disabled: status === "sending",
  });

  return (
    <>
      {/* Only above the form: once sent, the "Sent." note stands on its own */}
      <p id="form-title" className="label-mono mb-[18px] text-mutedText">
        Write a message
      </p>
      <form onSubmit={submit} noValidate aria-labelledby="form-title" className="grid gap-2">
        <div className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
          {field("name", "Your name", <input {...aria("name")} ref={nameRef} autoComplete="name" required />)}
          {field(
            "email",
            "Email",
            <input {...aria("email")} type="email" inputMode="email" autoComplete="email" required />,
          )}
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

        <div className="relative">
          {field("message", "Tell me about it", <textarea {...aria("message")} rows={4} maxLength={MAX} required />)}
          <span
            aria-hidden
            className="label-mono pointer-events-none absolute bottom-9 right-0 text-[11.5px] text-[var(--ink-faint)]"
          >
            {values.message.length} / {MAX}
          </span>
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
          <button
            type="submit"
            aria-busy={status === "sending"}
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
          <span className="label-mono text-mutedText">No spam, no newsletter</span>
        </div>
      </form>
    </>
  );
}
