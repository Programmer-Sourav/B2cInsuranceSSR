import jwt from "jsonwebtoken";

/**
 * Thin wrapper around jsonwebtoken. Kept in one file (SRP: this file's only
 * job is "sign/verify tokens") so token format/claims can change without
 * touching route handlers.
 */

const ACCESS_TOKEN_TTL = "15m";
const REFRESH_TOKEN_TTL = "30d";

function getSecret(name) {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required env var: ${name}`);
  return value;
}

export function signAccessToken({ userId, tenantId }) {
  return jwt.sign({ sub: userId, tenantId, type: "access" }, getSecret("JWT_ACCESS_SECRET"), {
    expiresIn: ACCESS_TOKEN_TTL
  });
}

export function signRefreshToken({ userId, tenantId, tokenVersion }) {
  return jwt.sign(
    { sub: userId, tenantId, tokenVersion, type: "refresh" },
    getSecret("JWT_REFRESH_SECRET"),
    { expiresIn: REFRESH_TOKEN_TTL }
  );
}

export function verifyAccessToken(token) {
  return jwt.verify(token, getSecret("JWT_ACCESS_SECRET"));
}

export function verifyRefreshToken(token) {
  return jwt.verify(token, getSecret("JWT_REFRESH_SECRET"));
}
