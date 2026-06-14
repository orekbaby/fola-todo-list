// ─────────────────────────────────────────────────────────────────────────────
// FILE: src/app.ts
//
// WHY THIS FILE EXISTS:
// This file creates and configures the Express app but does NOT start it.
// It is separate from index.ts so that tests can import the app
// without actually starting the server on a port.
//
// THE ORDER OF EVERYTHING HERE MATTERS.
// Express processes middleware and routes in registration order.
// Body parser must come first. Routes in the middle. 404 and error last.
// ─────────────────────────────────────────────────────────────────────────────

import express from 'express';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import todoRouter from './routes/todo.routes.js';
import { errorHandler } from './middleware/errorHandler.js';
import { notFound } from './middleware/notFound.js';
import { swaggerDocument } from './swagger/config.js';

const app = express();

// ── 1. Body parser ────────────────────────────────────────────────────────────
// Parses incoming JSON request bodies so req.body is available.
// Without this, req.body is undefined everywhere.
// Must be registered before any route that reads req.body.
app.use(express.json());

// ── 2. CORS ───────────────────────────────────────────────────────────────────
// Allows the browser to call this API from a different origin.
// In production you would specify the exact frontend URL instead of allowing all.
app.use(cors());

// ── 3. Swagger documentation ──────────────────────────────────────────────────
// Mounts the interactive API docs at /docs.
// Visit http://localhost:3000/docs to see and test all endpoints.
app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// ── 4. API routes — versioned ─────────────────────────────────────────────────
// Mounting the router at /api/v1/todos means every route inside todoRouter
// is automatically prefixed with /api/v1/todos.
//
// So router.get('/')    becomes GET  /api/v1/todos
// And router.get('/:id') becomes GET  /api/v1/todos/:id
//
// When we build v2, we just add: app.use('/api/v2/todos', v2Router)
// The v1 routes keep working — old clients never break.
app.use('/api/v1/todos', todoRouter);

// ── 5. 404 handler ────────────────────────────────────────────────────────────
// Any request that reaches here did not match any route above.
// We send a clean JSON 404 instead of Express's default HTML response.
app.use(notFound);

// ── 6. Error handler — ALWAYS last ───────────────────────────────────────────
// Catches any error passed via next(err) from anywhere in the app.
// Four parameters tells Express this is an error handler.
app.use(errorHandler);

export default app;
