// ─────────────────────────────────────────────────────────────────────────────
// FILE: src/validators/auth.validator.ts
//
// WHY THIS FILE EXISTS:
// Same reasoning as todo.validator.ts — never trust client input.
// Validate shape and rules before anything touches the auth service.
// ─────────────────────────────────────────────────────────────────────────────

import { z } from 'zod';

// ── Register Schema ───────────────────────────────────────────────────────────
// Password rules are intentionally strict here — minimum 8 characters.
// We do NOT check uniqueness of email here — that requires checking the
// data store, which is the service's job, not the validator's job.
// The validator only checks shape and format, not business rules.
export const RegisterSchema = z.object({
  firstName: z.string().min(2, 'First name must be at least 2 characters'),
  lastName: z.string().min(2, 'Last name must be at least 2 characters'),
  email: z.string().email('Must be a valid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

// ── Login Schema ──────────────────────────────────────────────────────────────
// Lighter validation here on purpose. We don't enforce the 8 character rule
// on login — a user's existing password might be different, we just need
// to check it's a non-empty string. The actual check happens in the service.
export const LoginSchema = z.object({
  email: z.string().email('Must be a valid email'),
  password: z.string().min(1, 'Password is required'),
});

// ── Refresh Token Schema ──────────────────────────────────────────────────────
export const RefreshTokenSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required'),
});

export type RegisterInput = z.infer<typeof RegisterSchema>;
export type LoginInput = z.infer<typeof LoginSchema>;
export type RefreshTokenInput = z.infer<typeof RefreshTokenSchema>;
