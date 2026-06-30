// ─────────────────────────────────────────────────────────────────────────────
// FILE: src/types/auth.ts
//
// WHY THIS FILE EXISTS:
// Defines what a User looks like in memory, and what data we put inside
// a JWT payload. Same reasoning as todo.ts — one source of truth.
// ─────────────────────────────────────────────────────────────────────────────

export interface User {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    // This is the bcrypt HASH, never the plain text password.
    // It is never sent back in any API response.
    passwordHash: string;
    createdAt: Date;
  }
  
  // What goes inside the JWT payload — kept small on purpose.
  // Never put the password hash or sensitive data in a JWT.
  // Anyone can decode a JWT payload, it is only the signature that is protected.
  export interface JwtPayload {
    userId: string;
    email: string;
  }
  
  // What we return to the client after register/login —
  // notice passwordHash is NOT here. We never send it back.
  export interface PublicUser {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  }
