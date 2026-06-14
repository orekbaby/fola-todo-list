// ─────────────────────────────────────────────────────────────────────────────
// FILE: src/controllers/todo.controller.ts
//
// WHY THIS FILE EXISTS:
// Controllers sit between the routes and the services.
// Their only job is to:
//   1. Read what the client sent (req.body, req.params, req.query)
//   2. Call the service with that data
//   3. Send the response back with the right status code
//
// Controllers contain NO business logic. They do not know how todos are stored,
// how filtering works, or how IDs are generated — that is the service's job.
// Controllers just translate between HTTP and the service.
//
// WHY try/catch + next(err) ON EVERY FUNCTION:
// If the service throws for any reason, next(err) sends it straight to the
// error handler middleware. Without this, the error would crash the server
// or hang the request with no response.
// ─────────────────────────────────────────────────────────────────────────────

import { Request, Response, NextFunction } from 'express';
import * as todoService from '../services/todo.service.js';
import { TodoQuerySchema } from '../validators/todo.validator.js';

// ── GET /api/v1/todos ─────────────────────────────────────────────────────────
// Returns all todos, with optional filtering, searching, sorting, pagination.
// req.query contains the query string params — ?completed=true&page=1 etc.
// We validate and parse them through TodoQuerySchema before using them.
export async function getAllTodos(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const filters = TodoQuerySchema.parse(req.query);
    const { data, total, page, limit } = todoService.getTodos(filters);

    res.json({
      success: true,
      data,
      pagination: { page, limit, total },
    });
  } catch (err) {
    next(err);
  }
}

// ── GET /api/v1/todos/:id ─────────────────────────────────────────────────────
// Returns a single todo by its ID.
// req.params.id is the :id part from the URL — /todos/abc123 → id = "abc123"
// If the service returns null, the todo does not exist — send 404.
export async function getTodoById(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    
    const todo = todoService.getTodoById(req.params.id as string);


    if (!todo) {
      res.status(404).json({ success: false, message: 'Todo not found' });
      return;
    }

    res.json({ success: true, data: todo });
  } catch (err) {
    next(err);
  }
}

// ── POST /api/v1/todos ────────────────────────────────────────────────────────
// Creates a new todo.
// req.body is already validated by the validate middleware on the route —
// so by the time we get here, we know the data is clean and correctly shaped.
// 201 Created is the correct status code when something new is created.
export async function createTodo(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const todo = todoService.createTodo(req.body);
    res.status(201).json({ success: true, data: todo });
  } catch (err) {
    next(err);
  }
}

// ── PATCH /api/v1/todos/:id ───────────────────────────────────────────────────
// Updates one or more fields on an existing todo.
// PATCH means partial update — you only send the fields you want to change.
// If the todo does not exist, send 404.
export async function updateTodo(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const todo = todoService.updateTodo(req.params.id as string, req.body);
    if (!todo) {
      res.status(404).json({ success: false, message: 'Todo not found' });
      return;
    }

    res.json({ success: true, data: todo });
  } catch (err) {
    next(err);
  }
}

// ── DELETE /api/v1/todos/:id ──────────────────────────────────────────────────
// Deletes a todo by its ID.
// 204 No Content is the correct status for a successful delete —
// there is nothing to send back because the resource no longer exists.
// If the todo does not exist, send 404.
export async function deleteTodo(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const todo = todoService.getTodoById(req.params.id as string);
    const deleted = todoService.deleteTodo(req.params.id as string);

    if (!deleted) {
      res.status(404).json({ success: false, message: 'Todo not found' });
      return;
    }

    res.sendStatus(204);
  } catch (err) {
    next(err);
  }
}
