// ─────────────────────────────────────────────────────────────────────────────
// FILE: src/validators/todo.validator.ts
//
// WHY THIS FILE EXISTS:
// The client can send anything in a request body — wrong types, missing fields,
// garbage data. Zod validates the shape and types before any business logic runs.
// If the data is wrong, it stops here and returns a clear error.
// Business logic never sees bad data.
//
// WHY ZOD AND NOT MANUAL CHECKS:
// Manual checks like "if (!req.body.title) return error" work but do not scale.
// Zod gives you type safety, automatic TypeScript types from your schema,
// and detailed error messages for every field in one place.
// ─────────────────────────────────────────────────────────────────────────────

import { z } from 'zod';

// ── Create Todo Schema ────────────────────────────────────────────────────────
// Used when POST /api/v1/todos is called.
// title is required and must be at least 3 characters.
// description is optional — the ? means it can be omitted.
// completed defaults to false if not provided.
export const CreateTodoSchema = z.object({
  title: z
  .string({ error: 'Title is required' })
    .min(3, 'Title must be at least 3 characters'),
  description: z.string().optional(),
  completed: z.boolean().optional().default(false),
});

// ── Update Todo Schema ────────────────────────────────────────────────────────
// Used when PATCH /api/v1/todos/:id is called.
// Everything is optional because you might only update one field.
// But if title IS provided, it still must be at least 3 characters.
export const UpdateTodoSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters').optional(),
  description: z.string().optional(),
  completed: z.boolean().optional(),
});

// ── Query Schema ──────────────────────────────────────────────────────────────
// Used when GET /api/v1/todos is called with query params.
// Query params always arrive as strings — "true", "1", "asc".
// The .transform() calls convert them to the right types.
//
// For example:
// ?completed=true  → arrives as string "true" → transformed to boolean true
// ?page=2          → arrives as string "2"    → transformed to number 2
export const TodoQuerySchema = z.object({
  completed: z
    .enum(['true', 'false'])
    .optional()
    .transform((val) => {
      if (val === undefined) return undefined;
      return val === 'true'; // convert "true" string to actual boolean true
    }),

  search: z.string().optional(),

  sort: z.enum(['asc', 'desc']).optional().default('desc'),

  page: z
    .string()
    .optional()
    .transform((val) => (val ? Number(val) : 1)), // default to page 1

  limit: z
    .string()
    .optional()
    .transform((val) => (val ? Number(val) : 10)), // default to 10 per page
});

// ── Inferred TypeScript Types ─────────────────────────────────────────────────
// z.infer<> extracts the TypeScript type directly from the Zod schema.
// This means you write the schema once and get the type for free —
// no need to define the same shape twice.
export type CreateTodoInput = z.infer<typeof CreateTodoSchema>;
export type UpdateTodoInput = z.infer<typeof UpdateTodoSchema>;
export type TodoQuery = z.infer<typeof TodoQuerySchema>;
