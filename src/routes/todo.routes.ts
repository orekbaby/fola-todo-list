// ─────────────────────────────────────────────────────────────────────────────
// FILE: src/routes/todo.routes.ts
//
// PHASE 4 UPDATE: Every single route now has `authenticate` as the first
// middleware. This means an unauthenticated request never even reaches
// the validation or controller — it gets a 401 immediately.
// ─────────────────────────────────────────────────────────────────────────────

import { Router } from 'express';
import {
  getAllTodos,
  getTodoById,
  createTodo,
  updateTodo,
  deleteTodo,
} from '../controllers/todo.controller';
import { validate } from '../middleware/validate';
import { authenticate } from '../middleware/authenticate';
import { CreateTodoSchema, UpdateTodoSchema } from '../validators/todo.validator';

const router = Router();

// authenticate runs FIRST on every route below — before validation,
// before the controller. No token, no access, full stop.
router.get('/', authenticate, getAllTodos);
router.get('/:id', authenticate, getTodoById);
router.post('/', authenticate, validate(CreateTodoSchema), createTodo);
router.patch('/:id', authenticate, validate(UpdateTodoSchema), updateTodo);
router.delete('/:id', authenticate, deleteTodo);

export default router;
