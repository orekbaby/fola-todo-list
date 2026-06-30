// ─────────────────────────────────────────────────────────────────────────────
// FILE: src/controllers/todo.controller.ts
//
// PHASE 4 UPDATE: req.user.userId is now available because the authenticate
// middleware runs before every one of these on the route. We pass it into
// every service call so todos stay scoped to the logged-in user.
// ─────────────────────────────────────────────────────────────────────────────

import { Request, Response, NextFunction } from 'express';
import * as todoService from '../services/todo.service';
import { TodoQuerySchema } from '../validators/todo.validator';

export async function getAllTodos(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    // req.user is guaranteed to exist here because authenticate middleware
    // runs first on this route and would have sent 401 otherwise.
    const userId = req.user!.userId;

    const filters = TodoQuerySchema.parse(req.query);
    const { data, total, page, limit } = todoService.getTodos(userId, filters);

    res.json({ success: true, data, pagination: { page, limit, total } });
  } catch (err) {
    next(err);
  }
}

export async function getTodoById(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user!.userId;
    const todo = todoService.getTodoById(req.params.id as string, userId);

    if (!todo) {
      res.status(404).json({ success: false, message: 'Todo not found' });
      return;
    }

    res.json({ success: true, data: todo });
  } catch (err) {
    next(err);
  }
}

export async function createTodo(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user!.userId;
    const todo = todoService.createTodo(userId, req.body);
    res.status(201).json({ success: true, data: todo });
  } catch (err) {
    next(err);
  }
}

export async function updateTodo(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user!.userId;
    const todo = todoService.updateTodo(req.params.id as string, userId, req.body);

    if (!todo) {
      res.status(404).json({ success: false, message: 'Todo not found' });
      return;
    }

    res.json({ success: true, data: todo });
  } catch (err) {
    next(err);
  }
}

export async function deleteTodo(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user!.userId;
    const deleted = todoService.deleteTodo(req.params.id as string, userId);

    if (!deleted) {
      res.status(404).json({ success: false, message: 'Todo not found' });
      return;
    }

    res.sendStatus(204);
  } catch (err) {
    next(err);
  }
}
