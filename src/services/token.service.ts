// ─────────────────────────────────────────────────────────────────────────────
// FILE: src/services/token.service.ts
//
// WHY THIS FILE EXISTS:
// All JWT signing and verifying logic lives in ONE place. If we ever need to
// change how tokens are made — different expiry, different secret rotation —
// we change it here, not in five different controllers.
//
// WHY TWO DIFFERENT SECRETS:
// Access and refresh tokens use DIFFERENT secret keys. This means even if
// the access token secret somehow leaked, an attacker could not forge a
// refresh token with it, and vice versa. Two separate blast radiuses.
//
// WHY TWO DIFFERENT EXPIRY TIMES:
// Access token: 15 minutes — short-lived, used on every API request.
// If stolen, the damage window is small.
// Refresh token: 7 days — long-lived, only used to get a new access token.
// Stored more carefully (in a real app, httpOnly cookie).
// ─────────────────────────────────────────────────────────────────────────────

import jwt, { JwtPayload } from 'jsonwebtoken';


const ACCESS_TOKEN_SECRET = process.env.JWT_ACCESS_SECRET as string;
const REFRESH_TOKEN_SECRET = process.env.JWT_REFRESH_SECRET as string;

if (!ACCESS_TOKEN_SECRET || !REFRESH_TOKEN_SECRET) {
  // Fail loudly at startup rather than silently signing tokens with "undefined"
  // as the secret — that would be a critical security hole.
  throw new Error(
    'JWT_ACCESS_SECRET and JWT_REFRESH_SECRET must be set in environment variables'
  );
}

// ── Sign Access Token ─────────────────────────────────────────────────────────
export function signAccessToken(payload: JwtPayload): string {
  return jwt.sign(payload, ACCESS_TOKEN_SECRET, { expiresIn: '15m' });
}

// ── Sign Refresh Token ────────────────────────────────────────────────────────
export function signRefreshToken(payload: JwtPayload): string {
  return jwt.sign(payload, REFRESH_TOKEN_SECRET, { expiresIn: '7d' });
}

// ── Verify Access Token ───────────────────────────────────────────────────────
// Throws if invalid or expired — the caller (middleware) catches this.
export function verifyAccessToken(token: string): JwtPayload {
  return jwt.verify(token, ACCESS_TOKEN_SECRET) as JwtPayload;
}

// ── Verify Refresh Token ──────────────────────────────────────────────────────
export function verifyRefreshToken(token: string): JwtPayload {
  return jwt.verify(token, REFRESH_TOKEN_SECRET) as JwtPayload;
}
