import { NextResponse } from "next/server";
import bcryptCompare from "@/lib/auth/passwordMock"; // see file for note
import { findUserByEmail } from "@/lib/api/writes/auth.writes";
import { signAccessToken, signRefreshToken } from "@/lib/auth/jwt";
import {
  ACCESS_COOKIE_NAME,
  REFRESH_COOKIE_NAME,
  accessTokenCookieOptions,
  refreshTokenCookieOptions
} from "@/lib/auth/cookies";

/**
 * POST /api/auth/login
 * Verifies credentials, then sets JWT access + refresh tokens as httpOnly,
 * Secure, SameSite=Strict cookies (FR-1.2 / NFR-2). The JSON response body
 * intentionally contains NO token — only non-sensitive profile info the
 * client is allowed to read.
 */
export async function POST(request) {
  const { email, password, tenantId } = await request.json();

  const user = await findUserByEmail({ tenantId, email });
  if (!user || !(await bcryptCompare(password, user.password_hash))) {
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  }

  const accessToken = signAccessToken({ userId: user.id, tenantId });
  const refreshToken = signRefreshToken({ userId: user.id, tenantId, tokenVersion: 1 });

  const response = NextResponse.json({ email: user.email });
  response.cookies.set(ACCESS_COOKIE_NAME, accessToken, accessTokenCookieOptions());
  response.cookies.set(REFRESH_COOKIE_NAME, refreshToken, refreshTokenCookieOptions());
  return response;
}
