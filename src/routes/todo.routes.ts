// ─────────────────────────────────────────────────────────────────────────────
// FILE: src/routes/todo.routes.ts
//
// WHY THIS FILE EXISTS:
// Routes are the entry point for every HTTP request. Their only job is to
// map a method + path to a controller function, and attach any middleware
// that should run before the controller.
//
// There is zero logic here. Routes just point to things.
// This makes it easy to look at this file and understand every endpoint
// the API has without reading any business logic.
//
// HOW VERSIONING WORKS HERE:
// This router does not know it is versioned. It just defines /  and /:id.
// The versioning happens in app.ts where we mount this router at /api/v1/todos.
// So router.get('/') becomes GET /api/v1/todos
// And router.get('/:id') becomes GET /api/v1/todos/:id
// ─────────────────────────────────────────────────────────────────────────────

import { Router } from 'express';
import {
  getAllTodos,
  getTodoById,
  createTodo,
  updateTodo,
  deleteTodo,
} from '../controllers/todo.controller.js';
import { validate } from '../middleware/validate.js';
import {
  CreateTodoSchema,
  UpdateTodoSchema,
} from '../validators/todo.validator.js';

const router = Router();

// GET /api/v1/todos
// No validation middleware here — query params are validated inside the controller.
router.get('/', getAllTodos);

// GET /api/v1/todos/:id
router.get('/:id', getTodoById);

// POST /api/v1/todos
// validate(CreateTodoSchema) runs first — if body is invalid, controller never runs.
router.post('/', validate(CreateTodoSchema), createTodo);

// PATCH /api/v1/todos/:id
// validate(UpdateTodoSchema) runs first — all fields optional but still validated.
router.patch('/:id', validate(UpdateTodoSchema), updateTodo);

// DELETE /api/v1/todos/:id
router.delete('/:id', deleteTodo);

export default router;
