import { NextResponse } from "next/server";

/**
 * Whitelabel tenant resolution + route protection.
 * Runs at the edge before any page/route handler.
 *
 * 1. Resolve the tenant's theme key from the request hostname and forward
 *    it as a header so server components can read it (see src/lib/seo and
 *    the root layout) without re-parsing the host everywhere.
 * 2. Gate authenticated-only routes by checking for the access-token cookie.
 *    (Signature verification happens per-request in route handlers /
 *    server actions — middleware only does a cheap presence check to avoid
 *    running crypto on every edge request.)
 */

const DOMAIN_TO_THEME = {
  "localhost:3000": "default",
  "localhost": "default",
  "acme-insurance.example.com": "acme-insurance"
};

const PROTECTED_PATHS = ["/checkout", "/claims", "/account"];

export function middleware(request) {
  const host = request.headers.get("host") || "localhost";
  const themeKey = DOMAIN_TO_THEME[host] || "default";

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-tenant-theme", themeKey);

  const { pathname } = request.nextUrl;
  const isProtected = PROTECTED_PATHS.some((p) => pathname.startsWith(p));
  const hasAccessToken = request.cookies.has("brisk_access_token");

  if (isProtected && !hasAccessToken) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next({ request: { headers: requestHeaders } });
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"]
};
