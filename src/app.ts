// ─────────────────────────────────────────────────────────────────────────────
// FILE: src/app.ts
//
// PHASE 4 UPDATE: Added helmet (security headers), generalLimiter (rate
// limiting on the whole API), and mounted the new auth router.
//
// ORDER STILL MATTERS. helmet and rate limiting go as early as possible —
// before body parsing — so malicious or excessive requests are rejected
// before we spend any work parsing their body.
// ─────────────────────────────────────────────────────────────────────────────

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import swaggerUi from 'swagger-ui-express';
import todoRouter from './routes/todo.routes';
import authRouter from './routes/auth.routes';
import { errorHandler } from './middleware/errorHandler';
import { notFound } from './middleware/notFound';
import { swaggerDocument } from './swagger/config';
import { generalLimiter } from './middleware/rate-limit';

const app = express();

// ── 1. Security headers — as early as possible ────────────────────────────────
app.use(helmet());

// ── 2. General rate limiting — applies to the whole API ───────────────────────
app.use(generalLimiter);

// ── 3. Body parser ─────────────────────────────────────────────────────────────
app.use(express.json());

// ── 4. CORS ────────────────────────────────────────────────────────────────────
app.use(cors());

// ── 5. Swagger documentation ───────────────────────────────────────────────────
app.use(
  '/docs',
  swaggerUi.serve,
  swaggerUi.setup(swaggerDocument, { swaggerOptions: { tryItOutEnabled: true } })
);

// ── 6. API routes — versioned ──────────────────────────────────────────────────
app.use('/api/v1/auth', authRouter);
app.use('/api/v1/todos', todoRouter);

// ── 7. 404 handler ──────────────────────────────────────────────────────────────
app.use(notFound);

// ── 8. Error handler — ALWAYS last ─────────────────────────────────────────────
app.use(errorHandler);

export default app;
