import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyRefreshToken, signAccessToken } from "@/lib/auth/jwt";
import { ACCESS_COOKIE_NAME, REFRESH_COOKIE_NAME, accessTokenCookieOptions } from "@/lib/auth/cookies";

/**
 * POST /api/auth/refresh
 * Silently mints a new access token from a still-valid refresh token
 * (FR-1.3), so the user is never forced to re-login every 15 minutes.
 */
export async function POST() {
  const refreshToken = cookies().get(REFRESH_COOKIE_NAME)?.value;
  if (!refreshToken) {
    return NextResponse.json({ error: "No refresh token" }, { status: 401 });
  }

  try {
    const payload = verifyRefreshToken(refreshToken);
    const accessToken = signAccessToken({ userId: payload.sub, tenantId: payload.tenantId });

    const response = NextResponse.json({ ok: true });
    response.cookies.set(ACCESS_COOKIE_NAME, accessToken, accessTokenCookieOptions());
    return response;
  } catch {
    return NextResponse.json({ error: "Invalid refresh token" }, { status: 401 });
  }
}
