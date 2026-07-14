import { NextResponse } from "next/server";
import { ACCESS_COOKIE_NAME, REFRESH_COOKIE_NAME, expiredCookieOptions } from "@/lib/auth/cookies";

/** POST /api/auth/logout — clears both cookies server-side (FR-1.4). */
export async function POST() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(ACCESS_COOKIE_NAME, "", expiredCookieOptions("/"));
  response.cookies.set(REFRESH_COOKIE_NAME, "", expiredCookieOptions("/api/auth"));
  return response;
}
