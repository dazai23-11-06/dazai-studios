import { NextResponse } from "next/server";
import { Resend } from "resend";

const ALLOWED_PROJECT_TYPES = new Set([
  "Digital Development",
  "Creative Design",
  "Creative Technology",
  "General Collaboration",
]);

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const HAS_NEWLINE = /[\r\n]/;

// Lightweight in-memory sliding-window rate limiter per IP (no PII stored)
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 5;
const rateBuckets = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const windowStart = now - RATE_WINDOW_MS;
  const recent = (rateBuckets.get(ip) ?? []).filter((ts) => ts > windowStart);

  if (recent.length >= RATE_MAX_REQUESTS) {
    rateBuckets.set(ip, recent);
    return true;
  }

  recent.push(now);
  rateBuckets.set(ip, recent);
  return false;
}

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return request.headers.get("x-real-ip") ?? "unknown";
}

interface ContactPayload {
  name?: unknown;
  email?: unknown;
  projectType?: unknown;
  message?: unknown;
  website?: unknown;
  startedAt?: unknown;
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: "Too many requests. Please wait a few minutes and try again." },
      { status: 429 }
    );
  }

  let body: ContactPayload;
  try {
    body = (await request.json()) as ContactPayload;
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }

  // Honeypot check: silently accept to avoid tipping off automated bots
  if (typeof body.website === "string" && body.website.trim().length > 0) {
    console.info("[contact] skipped: honeypot triggered");
    return NextResponse.json({ ok: true });
  }

  // Basic minimum-time bot check (reject submissions faster than 1.5s)
  if (
    typeof body.startedAt === "number" &&
    Number.isFinite(body.startedAt) &&
    Date.now() - body.startedAt < 1500
  ) {
    console.info("[contact] rejected: min fill time");
    return NextResponse.json(
      { error: "Please take a moment before submitting the form." },
      { status: 400 }
    );
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const projectType =
    typeof body.projectType === "string" ? body.projectType.trim() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";

  const fieldErrors: Record<string, string> = {};

  if (!name || name.length > 120 || HAS_NEWLINE.test(name)) {
    fieldErrors.name = "Please enter a valid name.";
  }

  if (
    !email ||
    email.length > 254 ||
    HAS_NEWLINE.test(email) ||
    !EMAIL_PATTERN.test(email)
  ) {
    fieldErrors.email = "Please enter a valid email address.";
  }

  if (!ALLOWED_PROJECT_TYPES.has(projectType)) {
    fieldErrors.projectType = "Please select a valid project type.";
  }

  if (!message || message.length < 12 || message.length > 4000) {
    fieldErrors.message =
      "Please enter a message between 12 and 4000 characters.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return NextResponse.json(
      { error: "Please check the highlighted fields.", fieldErrors },
      { status: 400 }
    );
  }

  const apiKey = process.env.RESEND_API_KEY?.trim();
  const fromEmail = process.env.RESEND_FROM_EMAIL?.trim();
  const toEmail =
    process.env.CONTACT_TO_EMAIL?.trim() || "dazaistudios23@gmail.com";

  if (!apiKey || !fromEmail) {
    console.warn("[contact] missing server config", {
      hasApiKey: Boolean(apiKey),
      hasFromEmail: Boolean(fromEmail),
    });
    return NextResponse.json(
      {
        error:
          "Email delivery is not configured yet. Please email dazaistudios23@gmail.com directly.",
        code: "NOT_CONFIGURED",
      },
      { status: 503 }
    );
  }

  try {
    const resend = new Resend(apiKey);
    const { data, error } = await resend.emails.send({
      from: fromEmail,
      to: toEmail,
      replyTo: email,
      subject: `[DAZAI Studios] ${projectType} — ${name}`,
      text: [
        `Name: ${name}`,
        `Email: ${email}`,
        `Project Type: ${projectType}`,
        "",
        "Message:",
        message,
      ].join("\n"),
    });

    if (error) {
      console.error("[contact] resend error", {
        name: error.name,
        message: error.message,
      });
      return NextResponse.json(
        {
          error:
            "Unable to deliver your enquiry right now. Please try again or email dazaistudios23@gmail.com.",
        },
        { status: 502 }
      );
    }

    console.info("[contact] resend accepted", { id: data?.id ?? null });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[contact] unexpected error", {
      type: err instanceof Error ? err.name : "unknown",
    });
    return NextResponse.json(
      {
        error:
          "Unable to deliver your enquiry right now. Please try again or email dazaistudios23@gmail.com.",
      },
      { status: 500 }
    );
  }
}
