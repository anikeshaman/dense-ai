import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth";

const NOINDEX_PREFIXES = [
  "/admin",
  "/rater",
  "/login",
  "/verification-status",
  "/api",
];

function applyNoIndexIfPrivate(pathname: string, response: NextResponse) {
  if (
    NOINDEX_PREFIXES.some((prefix) => pathname.startsWith(prefix)) &&
    !pathname.startsWith("/api/og")
  ) {
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
  }
  return response;
}

export async function proxy(request: NextRequest) {
  const url = request.nextUrl.clone();
  const host = request.headers.get("host") || "";

  // Enforce single non-www canonical domain when custom www host hits the app
  if (host.toLowerCase().startsWith("www.")) {
    url.host = host.replace(/^www\./i, "");
    return NextResponse.redirect(url, 301);
  }

  const { pathname } = request.nextUrl;
  const isProtected =
    pathname.startsWith("/rater") ||
    pathname.startsWith("/admin") ||
    pathname === "/verification-status";

  if (!isProtected) {
    return applyNoIndexIfPrivate(pathname, NextResponse.next());
  }

  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const session = token ? await verifySessionToken(token) : null;

  if (!session) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return applyNoIndexIfPrivate(pathname, NextResponse.redirect(loginUrl));
  }

  if (pathname.startsWith("/admin") && session.role !== "ADMIN") {
    return applyNoIndexIfPrivate(
      pathname,
      NextResponse.redirect(new URL("/rater/dashboard", request.url))
    );
  }

  if (pathname.startsWith("/rater") && session.role !== "RATER") {
    return applyNoIndexIfPrivate(
      pathname,
      NextResponse.redirect(new URL("/admin", request.url))
    );
  }

  return applyNoIndexIfPrivate(pathname, NextResponse.next());
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
