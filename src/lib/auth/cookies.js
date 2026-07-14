/**
 * Centralized cookie policy. Every cookie Brisk sets for auth goes through
 * here so the security posture (httpOnly + Secure + SameSite) can never be
 * accidentally weakened in an individual route handler.
 */

const isProd = process.env.NODE_ENV === "production";

export const ACCESS_COOKIE_NAME = "brisk_access_token";
export const REFRESH_COOKIE_NAME = "brisk_refresh_token";

export function accessTokenCookieOptions() {
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: "strict",
    path: "/",
    maxAge: 60 * 15 // 15 minutes, mirrors ACCESS_TOKEN_TTL
  };
}

export function refreshTokenCookieOptions() {
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: "strict",
    path: "/api/auth", // only sent to auth endpoints, not every request
    maxAge: 60 * 60 * 24 * 30 // 30 days
  };
}

export function expiredCookieOptions(basePath = "/") {
  return { httpOnly: true, secure: isProd, sameSite: "strict", path: basePath, maxAge: 0 };
}
