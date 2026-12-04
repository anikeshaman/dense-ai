import { NextResponse } from "next/server";
import {
  dataTypeOptions,
  projectTypeOptions,
  roleOptions,
  site,
} from "@/lib/config";

export const runtime = "nodejs";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const allowedRoles = new Set<string>(roleOptions);
const allowedProjectTypes = new Set<string>(projectTypeOptions);
const allowedDataTypes = new Set<string>(dataTypeOptions);

const recentRequests = new Map<string, number>();
const RATE_LIMIT_MS = 60_000;
const MAX_BODY_BYTES = 20_000;

function clean(value: unknown, max = 5000) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function getClientIp(request: Request) {
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;

  const vercelIp = request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim();
  if (vercelIp) return vercelIp;

  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || "unknown";
}

function pruneExpiredLimits(now: number) {
  if (recentRequests.size <= 5000) return;
  for (const [key, timestamp] of recentRequests) {
    if (now - timestamp > RATE_LIMIT_MS) {
      recentRequests.delete(key);
    }
  }
}

export async function POST(request: Request) {
  const contentType = (request.headers.get("content-type") || "")
    .split(";")[0]
    .trim()
    .toLowerCase();

  if (contentType !== "application/json") {
    return NextResponse.json(
      { message: "Invalid request format." },
      { status: 415 }
    );
  }

  const contentLength = Number(request.headers.get("content-length") || 0);
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    return NextResponse.json(
      { message: "The request is too large." },
      { status: 413 }
    );
  }

  let rawBody: string;
  try {
    rawBody = await request.text();
  } catch {
    return NextResponse.json(
      { message: "Invalid request." },
      { status: 400 }
    );
  }

  if (Buffer.byteLength(rawBody, "utf8") > MAX_BODY_BYTES) {
    return NextResponse.json(
      { message: "The request is too large." },
      { status: 413 }
    );
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawBody);
  } catch {
    return NextResponse.json(
      { message: "Invalid request." },
      { status: 400 }
    );
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return NextResponse.json(
      { message: "Invalid request." },
      { status: 400 }
    );
  }

  const body = parsed as Record<string, unknown>;

  // Honeypot: quietly accept bot submissions without sending email.
  if (clean(body.website, 200)) {
    return NextResponse.json({ ok: true });
  }

  const name = clean(body.name, 100);
  const company = clean(body.company, 150);
  const email = clean(body.email, 254).toLowerCase();
  const role = clean(body.role, 30);
  const projectType = clean(body.projectType, 80);
  const dataType = clean(body.dataType, 80);
  const volume = clean(body.volume, 100);
  const languages = clean(body.languages, 200);
  const timeline = clean(body.timeline, 100);
  const description = clean(body.description, 5000);

  if (
    name.length < 2 ||
    company.length < 2 ||
    !emailPattern.test(email) ||
    !allowedRoles.has(role) ||
    !allowedProjectTypes.has(projectType) ||
    !allowedDataTypes.has(dataType) ||
    description.length < 20
  ) {
    return NextResponse.json(
      { message: "Please check the required fields and try again." },
      { status: 400 }
    );
  }

  const ip = getClientIp(request);
  const rateLimitKey = ip !== "unknown" ? `ip:${ip}` : `email:${email}`;
  const now = Date.now();
  const previous = recentRequests.get(rateLimitKey);

  if (previous && now - previous < RATE_LIMIT_MS) {
    return NextResponse.json(
      { message: "Please wait a minute before submitting another inquiry." },
      { status: 429 }
    );
  }

  const resendKey = process.env.RESEND_API_KEY;
  const from = process.env.CONTACT_FROM_EMAIL;
  const to = process.env.CONTACT_TO_EMAIL || site.email;

  if (!resendKey || !from) {
    return NextResponse.json(
      {
        message:
          "The website email service is not configured yet. Please use the direct email option below.",
      },
      { status: 503 }
    );
  }

  const safeCompany = company.replace(/[\r\n]+/g, " ").slice(0, 150);

  let emailResponse: Response;
  try {
    emailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendKey}`,
        "Content-Type": "application/json",
      },
      signal: AbortSignal.timeout(10_000),
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: email,
        subject: `New Dense AI collaboration inquiry — ${safeCompany}`,
        text: [
          `Name: ${name}`,
          `Company: ${company}`,
          `Work email: ${email}`,
          `I am a: ${role}`,
          `Project type: ${projectType}`,
          `Data type: ${dataType}`,
          `Estimated volume: ${volume || "Not provided"}`,
          `Languages: ${languages || "Not provided"}`,
          `Timeline: ${timeline || "Not provided"}`,
          "",
          "Description:",
          description,
        ].join("\n"),
      }),
    });
  } catch {
    return NextResponse.json(
      {
        message:
          "The email service could not be reached right now. Please use the direct email option below.",
      },
      { status: 502 }
    );
  }

  if (!emailResponse.ok) {
    return NextResponse.json(
      {
        message:
          "The email service could not accept the inquiry. Please use the direct email option below.",
      },
      { status: 502 }
    );
  }

  recentRequests.set(rateLimitKey, now);
  pruneExpiredLimits(now);

  return NextResponse.json({ ok: true });
}
