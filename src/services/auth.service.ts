// ─────────────────────────────────────────────────────────────────────────────
// FILE: src/services/auth.service.ts
//
// WHY THIS FILE EXISTS:
// All the actual auth logic — hashing passwords, checking credentials,
// managing the user store. No req or res here, same pattern as todo.service.ts.
// ─────────────────────────────────────────────────────────────────────────────

import bcrypt from 'bcrypt';
import { PublicUser, User } from '../validators/types/auth';
import { RegisterInput } from '../validators/auth.validators';


// ── In-Memory User Store ──────────────────────────────────────────────────────
// Same approach as the todos array — resets on restart.
// In the next phase this becomes a real database table.
const users: User[] = [];

const SALT_ROUNDS = 10;

// ── Find user by email — used for login and uniqueness checks ────────────────
export function findUserByEmail(email: string): User | undefined {
  return users.find((u) => u.email.toLowerCase() === email.toLowerCase());
}

// ── Find user by id — used by auth middleware to confirm user still exists ───
export function findUserById(id: string): User | undefined {
  return users.find((u) => u.id === id);
}

// ── Strip passwordHash before sending user data back to the client ───────────
// We NEVER send the hash back in any response, even though it's not the
// plain password — it is still sensitive and serves no purpose client-side.
export function toPublicUser(user: User): PublicUser {
  return {
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
  };
}

// ── Register ───────────────────────────────────────────────────────────────────
// Throws a plain Error with a message if the email is already taken.
// The controller catches this and decides the HTTP response (409 Conflict).
export async function registerUser(input: RegisterInput): Promise<PublicUser> {
  const existing = findUserByEmail(input.email);
  if (existing) {
    throw new Error('Email is already registered');
  }

  // bcrypt.hash does the salting AND hashing in one call.
  // SALT_ROUNDS=10 is the standard tradeoff between security and speed.
  const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);

  const newUser: User = {
    id: crypto.randomUUID(),
    firstName: input.firstName,
    lastName: input.lastName,
    email: input.email,
    passwordHash,
    createdAt: new Date(),
  };

  users.push(newUser);
  return toPublicUser(newUser);
}

// ── Validate Login Credentials ────────────────────────────────────────────────
// Returns the full User (controller needs the id for the JWT) or null if
// the email doesn't exist OR the password is wrong.
//
// IMPORTANT SECURITY DETAIL: we return the exact same generic failure for
// both "email not found" and "wrong password". If we told the client
// specifically "email not found" vs "wrong password", an attacker could
// use that to discover which emails are registered on your system —
// this is called a user enumeration vulnerability.
export async function validateCredentials(
  email: string,
  password: string
): Promise<User | null> {
  const user = findUserByEmail(email);
  if (!user) return null;

  // bcrypt.compare re-hashes the input password and compares to the stored
  // hash. There is no decryption happening — hashing is one-way.
  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) return null;

  return user;
}
