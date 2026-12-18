import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, SESSION_HINT_COOKIE, verifySessionToken } from "@/lib/auth";

const NOINDEX_PREFIXES = [
  "/admin",
  "/rater",
  "/login",
  "/verification-status",
  "/api",
];

function applyNoIndexIfPrivate(
  pathname: string,
  response: NextResponse,
  normalizedHost?: string
) {
  const isNonCanonicalPreview =
    process.env.VERCEL_ENV === "preview" ||
    Boolean(normalizedHost && normalizedHost.endsWith(".vercel.app"));

  if (
    isNonCanonicalPreview ||
    (NOINDEX_PREFIXES.some((prefix) => pathname.startsWith(prefix)) &&
      !pathname.startsWith("/api/og"))
  ) {
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
  }
  return response;
}

function ensureSessionHintCookie(request: NextRequest, response: NextResponse) {
  if (request.cookies.get(SESSION_HINT_COOKIE)?.value !== "1") {
    response.cookies.set(SESSION_HINT_COOKIE, "1", {
      httpOnly: false,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
  }
}

export async function proxy(request: NextRequest) {
  const url = request.nextUrl.clone();
  const host = request.headers.get("host") || "";
  const normalizedHost = host.split(":")[0].toLowerCase();

  // Enforce single non-www canonical domain and redirect production vercel.app aliases to denseai.in
  if (normalizedHost.startsWith("www.")) {
    url.host = normalizedHost.replace(/^www\./, "");
    return NextResponse.redirect(url, 308);
  }
  if (
    normalizedHost.endsWith(".vercel.app") &&
    process.env.VERCEL_ENV !== "preview"
  ) {
    url.protocol = "https:";
    url.host = "denseai.in";
    url.port = "";
    return NextResponse.redirect(url, 308);
  }

  const { pathname } = request.nextUrl;
  const isProtected =
    pathname.startsWith("/rater") ||
    pathname.startsWith("/admin") ||
    pathname === "/verification-status";

  const token = request.cookies.get(SESSION_COOKIE)?.value;

  if (!isProtected) {
    const response = NextResponse.next();
    if (token && request.cookies.get(SESSION_HINT_COOKIE)?.value !== "1") {
      const session = await verifySessionToken(token);
      if (session) {
        ensureSessionHintCookie(request, response);
      }
    }
    return applyNoIndexIfPrivate(pathname, response, normalizedHost);
  }

  const session = token ? await verifySessionToken(token) : null;

  if (!session) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return applyNoIndexIfPrivate(pathname, NextResponse.redirect(loginUrl), normalizedHost);
  }

  if (pathname.startsWith("/admin") && session.role !== "ADMIN") {
    return applyNoIndexIfPrivate(
      pathname,
      NextResponse.redirect(new URL("/rater/dashboard", request.url)),
      normalizedHost
    );
  }

  if (pathname.startsWith("/rater") && session.role !== "RATER") {
    return applyNoIndexIfPrivate(
      pathname,
      NextResponse.redirect(new URL("/admin", request.url)),
      normalizedHost
    );
  }

  const response = NextResponse.next();
  ensureSessionHintCookie(request, response);
  return applyNoIndexIfPrivate(pathname, response, normalizedHost);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
