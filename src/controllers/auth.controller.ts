// ─────────────────────────────────────────────────────────────────────────────
// FILE: src/controllers/auth.controller.ts
//
// WHY THIS FILE EXISTS:
// Same pattern as todo.controller.ts — reads req, calls service, sends res.
// No business logic, no password handling logic, no token logic — all of
// that lives in auth.service.ts and token.service.ts.
// ─────────────────────────────────────────────────────────────────────────────

import { Request, Response, NextFunction } from 'express';
import * as authService from '../services/auth.service';
import * as tokenService from '../services/token.service';

// ── POST /api/v1/auth/register ────────────────────────────────────────────────
export async function register(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    // req.body is already validated by the validate(RegisterSchema) middleware
    // on the route, so we know firstName, lastName, email, password are all
    // present and correctly shaped by the time we get here.
    const user = await authService.registerUser(req.body);

    res.status(201).json({ success: true, data: user });
  } catch (err) {
    // registerUser throws a plain Error if the email is already taken.
    // We check for that specific message and respond with 409 Conflict.
    // Anything else falls through to the generic error handler.
    if (err instanceof Error && err.message === 'Email is already registered') {
      res.status(409).json({ success: false, message: err.message });
      return;
    }
    next(err);
  }
}

// ── POST /api/v1/auth/login ───────────────────────────────────────────────────
export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email, password } = req.body;

    const user = await authService.validateCredentials(email, password);

    if (!user) {
      // Generic message — does not reveal whether the email exists or the
      // password was wrong. This is intentional, see auth.service.ts comment.
      res.status(401).json({ success: false, message: 'Invalid email or password' });
      return;
    }

    // The JWT payload is intentionally small — just enough to identify the user.
    const payload = { userId: user.id, email: user.email };

    const accessToken = tokenService.signAccessToken(payload);
    const refreshToken = tokenService.signRefreshToken(payload);

    res.json({
      success: true,
      data: {
        user: authService.toPublicUser(user),
        accessToken,
        refreshToken,
      },
    });
  } catch (err) {
    next(err);
  }
}

// ── POST /api/v1/auth/refresh-token ───────────────────────────────────────────
export async function refreshToken(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { refreshToken: incomingToken } = req.body;

    let decoded;
    try {
      decoded = tokenService.verifyRefreshToken(incomingToken);
    } catch (err) {
      // Refresh token is invalid or expired — user must log in again fully.
      res.status(401).json({ success: false, message: 'Invalid or expired refresh token' });
      return;
    }

    // Confirm the user still exists — handles the edge case where a user
    // was deleted but still has an old, unexpired refresh token floating around.
    const user = authService.findUserById(decoded.userId);
    if (!user) {
      res.status(401).json({ success: false, message: 'User no longer exists' });
      return;
    }

    // Issue a brand new access token. We do NOT issue a new refresh token here —
    // that would be "refresh token rotation", a more advanced pattern.
    // For this phase, the refresh token stays valid until its own 7 day expiry.
    const newAccessToken = tokenService.signAccessToken({
      userId: user.id,
      email: user.email,
    });

    res.json({
      success: true,
      data: { accessToken: newAccessToken },
    });
  } catch (err) {
    next(err);
  }
}

// ── POST /api/v1/auth/logout ──────────────────────────────────────────────────
// IMPORTANT CONCEPT: We cannot actually invalidate a JWT that has already
// been issued — there is no server-side session to delete. What "logout"
// means here is purely a CLIENT-SIDE action: the client deletes the tokens
// it is holding (from memory, localStorage, or cookies) and stops sending them.
//
// This endpoint exists mainly for:
// 1. A consistent API shape (clients expect a logout endpoint to call)
// 2. A place to plug in a token blocklist later if instant invalidation
//    becomes a real requirement (see Phase 4 notes on JWT invalidation)
export async function logout(req: Request, res: Response): Promise<void> {
  res.json({
    success: true,
    message: 'Logged out. Please discard your tokens on the client.',
  });
}
