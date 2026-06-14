"use strict";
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
Object.defineProperty(exports, "__esModule", { value: true });
exports.TodoQuerySchema = exports.UpdateTodoSchema = exports.CreateTodoSchema = void 0;
const zod_1 = require("zod");
// ── Create Todo Schema ────────────────────────────────────────────────────────
// Used when POST /api/v1/todos is called.
// title is required and must be at least 3 characters.
// description is optional — the ? means it can be omitted.
// completed defaults to false if not provided.
exports.CreateTodoSchema = zod_1.z.object({
    title: zod_1.z
        .string({ error: 'Title is required' })
        .min(3, 'Title must be at least 3 characters'),
    description: zod_1.z.string().optional(),
    completed: zod_1.z.boolean().optional().default(false),
});
// ── Update Todo Schema ────────────────────────────────────────────────────────
// Used when PATCH /api/v1/todos/:id is called.
// Everything is optional because you might only update one field.
// But if title IS provided, it still must be at least 3 characters.
exports.UpdateTodoSchema = zod_1.z.object({
    title: zod_1.z.string().min(3, 'Title must be at least 3 characters').optional(),
    description: zod_1.z.string().optional(),
    completed: zod_1.z.boolean().optional(),
});
// ── Query Schema ──────────────────────────────────────────────────────────────
// Used when GET /api/v1/todos is called with query params.
// Query params always arrive as strings — "true", "1", "asc".
// The .transform() calls convert them to the right types.
//
// For example:
// ?completed=true  → arrives as string "true" → transformed to boolean true
// ?page=2          → arrives as string "2"    → transformed to number 2
exports.TodoQuerySchema = zod_1.z.object({
    completed: zod_1.z
        .enum(['true', 'false'])
        .optional()
        .transform((val) => {
        if (val === undefined)
            return undefined;
        return val === 'true'; // convert "true" string to actual boolean true
    }),
    search: zod_1.z.string().optional(),
    sort: zod_1.z.enum(['asc', 'desc']).optional().default('desc'),
    page: zod_1.z
        .string()
        .optional()
        .transform((val) => (val ? Number(val) : 1)), // default to page 1
    limit: zod_1.z
        .string()
        .optional()
        .transform((val) => (val ? Number(val) : 10)), // default to 10 per page
});
