"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { STUDIO_CONFIG } from "@/config/studio";
import {
  Container,
  EditorialGrid,
  Eyebrow,
  Hairline,
  Section,
} from "../layout/Primitives";
import { Reveal } from "../ui/Reveal";

const PROJECT_TYPES = [
  "Digital Development",
  "Creative Design",
  "Creative Technology",
  "General Collaboration",
] as const;

interface FormValues {
  name: string;
  email: string;
  projectType: string;
  message: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  projectType?: string;
  message?: string;
  submit?: string;
}

const INITIAL_VALUES: FormValues = {
  name: "",
  email: "",
  projectType: PROJECT_TYPES[0],
  message: "",
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateForm(values: FormValues): FormErrors {
  const errors: FormErrors = {};

  if (!values.name.trim()) {
    errors.name = "Please enter your name.";
  }

  if (!values.email.trim()) {
    errors.email = "Please enter your email address.";
  } else if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = "Please enter a valid email address.";
  }

  if (!values.projectType.trim()) {
    errors.projectType = "Please select a project type.";
  }

  if (!values.message.trim()) {
    errors.message = "Please tell us a bit about your idea or project.";
  } else if (values.message.trim().length < 12) {
    errors.message = "Please provide at least 12 characters of context.";
  }

  return errors;
}

/**
 * Section 05 — Contact: Editorial CTA, configurable email link,
 * and accessible enquiry form with honest preview/backend submission handling.
 */
export function ContactSection() {
  const formId = useId();
  const startedAtRef = useRef<number | null>(null);
  const [values, setValues] = useState<FormValues>(INITIAL_VALUES);
  const [honeypot, setHoneypot] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [notConfigured, setNotConfigured] = useState(false);

  useEffect(() => {
    startedAtRef.current = Date.now();
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    const validationErrors = validateForm(values);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setNotConfigured(false);
    setSubmitting(true);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: values.name,
          email: values.email,
          projectType: values.projectType,
          message: values.message,
          website: honeypot,
          startedAt: startedAtRef.current,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        code?: string;
        fieldErrors?: FormErrors;
      };

      if (!response.ok) {
        if (data.code === "NOT_CONFIGURED") {
          setNotConfigured(true);
        }
        setErrors({
          ...(data.fieldErrors ?? {}),
          submit:
            data.error ??
            "Unable to send right now. Please try again or email us directly.",
        });
        return;
      }

      setSubmitted(true);
    } catch {
      setErrors({
        submit:
          "Network error while sending your enquiry. Please try again or reach out directly via email.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setValues(INITIAL_VALUES);
    setHoneypot("");
    setErrors({});
    setNotConfigured(false);
    setSubmitted(false);
    startedAtRef.current = Date.now();
  };

  const mailtoHref = `mailto:${STUDIO_CONFIG.contactEmail}?subject=${encodeURIComponent(
    `[DAZAI Studios] ${values.projectType || "Project Enquiry"}`
  )}&body=${encodeURIComponent(
    values.message
      ? `Name: ${values.name}\nEmail: ${values.email}\nProject Type: ${values.projectType}\n\n${values.message}`
      : ""
  )}`;

  return (
    <Section id="contact" bordered spacing="spacious" className="scroll-mt-20">
      <Container>
        <Reveal>
          <Eyebrow index="04">Contact</Eyebrow>
        </Reveal>

        <EditorialGrid className="mt-8 sm:mt-10">
          <div className="col-span-4 md:col-span-8 lg:col-span-11">
            <Reveal delay={80}>
              <h2 className="type-display uppercase">
                <span className="block text-foreground">HAVE AN IDEA?</span>
                <span className="text-chrome block">
                  LET&apos;S MAKE IT REAL.
                </span>
              </h2>
            </Reveal>
          </div>
        </EditorialGrid>

        <Hairline className="my-[var(--space-block)]" />

        <EditorialGrid className="items-start gap-y-14">
          {/* Left Column: Supporting Copy + Prominent Email CTA */}
          <div className="col-span-4 flex flex-col gap-10 md:col-span-8 lg:col-span-5">
            <Reveal delay={140}>
              <p className="type-body-lg max-w-md text-foreground/80">
                Have a project in mind, an interesting idea or simply want to
                collaborate? We&apos;d love to hear from you.
              </p>
            </Reveal>

            <Reveal delay={200}>
              <div className="flex flex-col gap-5 border-t border-border-subtle pt-6">
                <div className="flex items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 rounded-full"
                    style={{
                      background:
                        "radial-gradient(circle at 32% 32%, #ffffff 0%, #a1a1aa 48%, #27272a 100%)",
                    }}
                  />
                  <span className="type-meta text-muted">Direct Enquiry</span>
                </div>

                <a
                  href={`mailto:${STUDIO_CONFIG.contactEmail}`}
                  className="group relative inline-flex w-fit max-w-full items-center gap-3 pb-1.5 font-display text-xl font-semibold tracking-tight text-foreground transition-colors duration-300 hover:text-chrome focus:outline-none focus-visible:outline-1 focus-visible:outline-foreground/60 focus-visible:outline-offset-4 sm:text-2xl"
                >
                  <span className="break-all">{STUDIO_CONFIG.contactEmail}</span>
                  <span
                    aria-hidden="true"
                    className="inline-block text-lg transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  >
                    ↗
                  </span>
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-35 bg-border-strong transition-transform duration-300 ease-out group-hover:scale-x-100 group-hover:bg-foreground"
                  />
                </a>

                <div className="pt-2">
                  <a
                    href={`mailto:${STUDIO_CONFIG.contactEmail}`}
                    className="group inline-flex items-center gap-3 border border-foreground bg-foreground px-7 py-4 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-background transition-colors duration-300 hover:bg-chrome focus:outline-none focus-visible:outline-1 focus-visible:outline-foreground/60 focus-visible:outline-offset-4"
                  >
                    <span>Start a Conversation</span>
                    <span
                      aria-hidden="true"
                      className="inline-block transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    >
                      ↗
                    </span>
                  </a>
                </div>
              </div>
            </Reveal>
          </div>

          {/* Right Column: Accessible Enquiry Form */}
          <div className="col-span-4 md:col-span-8 lg:col-span-6 lg:col-start-7">
            <Reveal delay={220}>
              {submitted ? (
                <div
                  role="status"
                  aria-live="polite"
                  className="border border-border-subtle bg-elevated/70 p-8 sm:p-10"
                >
                  <Eyebrow index="OK">Enquiry Received</Eyebrow>

                  <h3 className="type-title mt-4 uppercase text-foreground">
                    Thank you for reaching out.
                  </h3>

                  <p className="type-body mt-4 max-w-md text-secondary">
                    Your message has been delivered to DAZAI Studios. We will
                    review your enquiry and respond shortly.
                  </p>

                  <div className="mt-8 flex flex-wrap items-center gap-6">
                    <button
                      type="button"
                      onClick={handleReset}
                      className="font-mono text-xs uppercase tracking-[0.16em] text-secondary underline decoration-border-strong underline-offset-4 transition-colors hover:text-foreground"
                    >
                      Send another enquiry
                    </button>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  noValidate
                  aria-busy={submitting}
                  className="relative flex flex-col gap-7 border border-border-strong/55 bg-elevated/92 p-6 backdrop-blur-md sm:p-8 lg:p-10"
                >
                  {/* Honeypot field for basic spam protection (ignored by password managers) */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -left-[9999px] h-0 w-0 overflow-hidden opacity-0"
                  >
                    <label htmlFor={`${formId}-hp`}>Leave blank</label>
                    <input
                      id={`${formId}-hp`}
                      name="hp_check"
                      type="text"
                      tabIndex={-1}
                      autoComplete="new-password"
                      data-lpignore="true"
                      data-1p-ignore="true"
                      value={honeypot}
                      onChange={(e) => setHoneypot(e.target.value)}
                    />
                  </div>
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-foreground/50 via-chrome/25 to-transparent"
                  />
                  <div className="grid grid-cols-1 gap-7 sm:grid-cols-2">
                    {/* Name */}
                    <div className="flex flex-col gap-2">
                      <label
                        htmlFor={`${formId}-name`}
                        className="type-meta text-secondary"
                      >
                        Name
                      </label>
                      <input
                        id={`${formId}-name`}
                        name="name"
                        type="text"
                        autoComplete="name"
                        required
                        value={values.name}
                        onChange={(e) =>
                          setValues((prev) => ({
                            ...prev,
                            name: e.target.value,
                          }))
                        }
                        aria-invalid={Boolean(errors.name)}
                        aria-describedby={
                          errors.name ? `${formId}-name-error` : undefined
                        }
                        placeholder="Your name"
                        className={`border-b bg-transparent py-3 text-sm text-foreground transition-colors duration-300 placeholder:text-muted focus:border-foreground focus:outline-none ${
                          errors.name
                            ? "border-red-400/70"
                            : "border-border-subtle"
                        }`}
                      />
                      {errors.name ? (
                        <p
                          id={`${formId}-name-error`}
                          role="alert"
                          className="font-mono text-xs text-red-400"
                        >
                          {errors.name}
                        </p>
                      ) : null}
                    </div>

                    {/* Email */}
                    <div className="flex flex-col gap-2">
                      <label
                        htmlFor={`${formId}-email`}
                        className="type-meta text-secondary"
                      >
                        Email address
                      </label>
                      <input
                        id={`${formId}-email`}
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                        value={values.email}
                        onChange={(e) =>
                          setValues((prev) => ({
                            ...prev,
                            email: e.target.value,
                          }))
                        }
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={
                          errors.email ? `${formId}-email-error` : undefined
                        }
                        placeholder="you@domain.com"
                        className={`border-b bg-transparent py-3 text-sm text-foreground transition-colors duration-300 placeholder:text-muted focus:border-foreground focus:outline-none ${
                          errors.email
                            ? "border-red-400/70"
                            : "border-border-subtle"
                        }`}
                      />
                      {errors.email ? (
                        <p
                          id={`${formId}-email-error`}
                          role="alert"
                          className="font-mono text-xs text-red-400"
                        >
                          {errors.email}
                        </p>
                      ) : null}
                    </div>
                  </div>

                  {/* Project Type */}
                  <div className="flex flex-col gap-2">
                    <label
                      htmlFor={`${formId}-project-type`}
                      className="type-meta text-secondary"
                    >
                      Project Type
                    </label>
                    <select
                      id={`${formId}-project-type`}
                      name="projectType"
                      value={values.projectType}
                      onChange={(e) =>
                        setValues((prev) => ({
                          ...prev,
                          projectType: e.target.value,
                        }))
                      }
                      aria-invalid={Boolean(errors.projectType)}
                      aria-describedby={
                        errors.projectType
                          ? `${formId}-project-type-error`
                          : undefined
                      }
                      className="border-b border-border-subtle bg-elevated py-3 text-sm text-foreground focus:border-foreground focus:outline-none"
                    >
                      {PROJECT_TYPES.map((type) => (
                        <option key={type} value={type} className="bg-elevated">
                          {type}
                        </option>
                      ))}
                    </select>
                    {errors.projectType ? (
                      <p
                        id={`${formId}-project-type-error`}
                        role="alert"
                        className="font-mono text-xs text-red-400"
                      >
                        {errors.projectType}
                      </p>
                    ) : null}
                  </div>

                  {/* Message */}
                  <div className="flex flex-col gap-2">
                    <label
                      htmlFor={`${formId}-message`}
                      className="type-meta text-secondary"
                    >
                      Message
                    </label>
                    <textarea
                      id={`${formId}-message`}
                      name="message"
                      rows={4}
                      required
                      value={values.message}
                      onChange={(e) =>
                        setValues((prev) => ({
                          ...prev,
                          message: e.target.value,
                        }))
                      }
                      aria-invalid={Boolean(errors.message)}
                      aria-describedby={
                        errors.message ? `${formId}-message-error` : undefined
                      }
                      placeholder="Tell us about your idea, timeline, or goals..."
                      className={`resize-y border-b bg-transparent py-3 text-sm text-foreground transition-colors duration-300 placeholder:text-muted focus:border-foreground focus:outline-none ${
                        errors.message
                          ? "border-red-400/70"
                          : "border-border-subtle"
                      }`}
                    />
                    {errors.message ? (
                      <p
                        id={`${formId}-message-error`}
                        role="alert"
                        className="font-mono text-xs text-red-400"
                      >
                        {errors.message}
                      </p>
                    ) : null}
                  </div>

                  {errors.submit ? (
                    <div role="alert" className="flex flex-col gap-3">
                      <p className="font-mono text-xs text-red-400">
                        {errors.submit}
                      </p>
                      {notConfigured ? (
                        <a
                          href={mailtoHref}
                          className="w-fit font-mono text-xs uppercase tracking-[0.16em] text-foreground underline decoration-border-strong underline-offset-4 transition-colors hover:text-chrome"
                        >
                          Open enquiry in email client ↗
                        </a>
                      ) : null}
                    </div>
                  ) : null}

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="group inline-flex items-center gap-3 border border-border-strong bg-foreground px-6 py-3.5 font-mono text-xs uppercase tracking-[0.18em] text-background transition-[background-color,transform] duration-300 hover:bg-chrome active:scale-[0.99] motion-reduce:active:scale-100 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <span>{submitting ? "Sending..." : "Send Enquiry"}</span>
                      <span
                        aria-hidden="true"
                        className="inline-block transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      >
                        ↗
                      </span>
                    </button>
                  </div>
                </form>
              )}
            </Reveal>
          </div>
        </EditorialGrid>
      </Container>
    </Section>
  );
}
