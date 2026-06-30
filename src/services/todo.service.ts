// ─────────────────────────────────────────────────────────────────────────────
// FILE: src/services/todo.service.ts
//
// PHASE 4 UPDATE: Every function now takes a userId and only operates on
// that user's todos. This is what makes todos "user-specific" — User A
// can never see, update, or delete User B's todos, because every query
// filters by userId first.
// ─────────────────────────────────────────────────────────────────────────────


import { TodoQuery, CreateTodoInput, UpdateTodoInput } from '../validators/todo.validator';
import { Todo } from '../validators/types/types';

let todos: Todo[] = [];

// ── Get All Todos — SCOPED TO ONE USER ────────────────────────────────────────
// The very first filter is always userId. Everything else — completed,
// search, sort, pagination — only ever operates on that user's subset.
export function getTodos(userId: string, filters: TodoQuery) {
  const { completed, search, sort, page, limit } = filters;

  // Step 0 (NEW): Only this user's todos, ever.
  let result = todos.filter((todo) => todo.userId === userId);

  if (completed !== undefined) {
    result = result.filter((todo) => todo.completed === completed);
  }

  if (search) {
    const searchLower = search.toLowerCase();
    result = result.filter((todo) => todo.title.toLowerCase().includes(searchLower));
  }

  result.sort((a, b) => {
    const diff = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    return sort === 'asc' ? diff : -diff;
  });

  const total = result.length;
  const offset = (page - 1) * limit;
  const data = result.slice(offset, offset + limit);

  return { data, total, page, limit };
}

// ── Get Single Todo — SCOPED TO ONE USER ──────────────────────────────────────
// CRITICAL: we check BOTH id AND userId. If User B tries to fetch User A's
// todo by guessing the id, this returns null — not because the todo doesn't
// exist, but because it doesn't belong to them. From their perspective it
// looks exactly like a 404, which is correct — we never reveal it exists.
export function getTodoById(id: string, userId: string): Todo | null {
  return todos.find((todo) => todo.id === id && todo.userId === userId) ?? null;
}

// ── Create Todo — automatically owned by the authenticated user ──────────────
export function createTodo(userId: string, input: CreateTodoInput): Todo {
  const newTodo: Todo = {
    id: crypto.randomUUID(),
    userId,
    title: input.title,
    description: input.description,
    completed: input.completed ?? false,
    createdAt: new Date().toISOString(),
  };

  todos.push(newTodo);
  return newTodo;
}

// ── Update Todo — SCOPED TO ONE USER ──────────────────────────────────────────
export function updateTodo(id: string, userId: string, input: UpdateTodoInput): Todo | null {
  const index = todos.findIndex((todo) => todo.id === id && todo.userId === userId);
  if (index === -1) return null;

  todos[index] = { ...todos[index], ...input };
  return todos[index];
}

// ── Delete Todo — SCOPED TO ONE USER ──────────────────────────────────────────
export function deleteTodo(id: string, userId: string): boolean {
  const index = todos.findIndex((todo) => todo.id === id && todo.userId === userId);
  if (index === -1) return false;

  todos.splice(index, 1);
  return true;
}
