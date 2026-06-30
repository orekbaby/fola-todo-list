// ─────────────────────────────────────────────────────────────────────────────
// FILE: src/middleware/authenticate.ts
//
// WHY THIS FILE EXISTS:
// Any route that should require login attaches this middleware.
// It reads the Authorization header, verifies the JWT, and if valid,
// attaches the user's id and email to req.user so controllers can use it.
//
// If the token is missing, malformed, or expired — 401 immediately.
// The controller never runs.
// ─────────────────────────────────────────────────────────────────────────────

import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from '../services/token.service';
import { JwtPayload } from 'jsonwebtoken';


// Extends Express's Request type so TypeScript knows req.user can exist.
// Without this, every controller that reads req.user would error with
// "Property 'user' does not exist on type 'Request'".
declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}

export function authenticate(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;

  // Tokens arrive as: Authorization: Bearer eyJhbGciOiJIUzI1NiJ9...
  // We check for the "Bearer " prefix specifically — anything else is rejected.
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ success: false, message: 'No token provided' });
    return;
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = verifyAccessToken(token);
    // Attach to the request — every controller after this point can
    // read req.user.userId to know exactly who is making the request.
    req.user = decoded;
    next();
  } catch (err) {
    // verifyAccessToken throws if the signature is invalid OR if expired.
    // Both cases get the same generic message — we don't need to tell
    // the client exactly why, just that the token isn't valid.
    res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
}
