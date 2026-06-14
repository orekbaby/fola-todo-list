// ─────────────────────────────────────────────────────────────────────────────
// FILE: src/middleware/errorHandler.ts
//
// WHY THIS FILE EXISTS:
// Any time next(err) is called anywhere in the app, Express looks for a
// middleware with FOUR parameters to handle it. This is that middleware.
//
// Having one central error handler means:
// - Every error response has the same consistent shape
// - You log errors in one place, not scattered across every controller
// - Controllers stay clean — they just call next(err) and this takes over
//
// CRITICAL: This must be registered LAST in app.ts after all routes.
// Express identifies error handlers by the four-parameter signature.
// If you only write three parameters it will not work as an error handler.
// ─────────────────────────────────────────────────────────────────────────────

import { Request, Response, NextFunction } from 'express';

export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  // next must be here even if unused — without it Express won't treat
  // this as an error handler. This is a quirk of Express.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  next: NextFunction
): void {
  // Log the error with timestamp and which route caused it.
  // In a real app this would go to a logging service like Datadog or Sentry.
  console.error(
    `[${new Date().toISOString()}] ERROR ${req.method} ${req.url} — ${err.message}`
  );

  // Every error response has the same shape: success false + message.
  // The frontend always knows what to expect — it never has to guess.
  res.status(500).json({
    success: false,
    message: err.message || 'Internal server error',
  });
}
