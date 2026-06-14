// ─────────────────────────────────────────────────────────────────────────────
// FILE: src/services/todo.service.ts
//
// WHY THIS FILE EXISTS:
// This is where all the actual work happens. The service owns the data
// and all the logic for reading, creating, updating, and deleting todos.
//
// There is NO req or res anywhere in this file.
// That is intentional. The service does not know or care about HTTP.
// It just takes data in and returns data out.
//
// WHY THIS MATTERS:
// Because the service has no Express dependency, you can test it without
// starting a server. You can also reuse it from a CLI, a background job,
// or any other context without changing a single line.
// ─────────────────────────────────────────────────────────────────────────────
export interface Todo {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  createdAt: Date;
}

import { TodoQuery } from '../validators/todo.validator.js';
import type { CreateTodoInput, UpdateTodoInput } from '../validators/todo.validator.js';


// ── In-Memory Store ───────────────────────────────────────────────────────────
// This array is the "database" for now. It lives in memory so it resets
// every time you restart the server. In a real app this would be a database.
// We seed it with a few todos so the API is not empty when you first test it.
let todos: Todo[] = [
  {
    id: crypto.randomUUID(),
    title: 'Learn Express.js',
    description: 'Build REST APIs with Express and TypeScript',
    completed: true,
    createdAt: new Date('2024-01-01'),
  },
  {
    id: crypto.randomUUID(),
    title: 'Learn TypeScript',
    description: 'Understand types, interfaces, and generics',
    completed: false,
    createdAt: new Date('2024-01-02'),
  },
  {
    id: crypto.randomUUID(),
    title: 'Go grocery shopping',
    description: 'Buy vegetables, fruits, and milk',
    completed: false,
    createdAt: new Date('2024-01-03'),
  },
];

// ── Get All Todos ─────────────────────────────────────────────────────────────
// Supports filtering, searching, sorting, and pagination all at once.
// Each step is applied in order: filter → search → sort → paginate.
export function getTodos(filters: TodoQuery) {
  const { completed, search, sort, page, limit } = filters;

  // Start with a copy of all todos.
  // We spread into a new array so the original is never mutated.
  let result = [...todos];

  // Step 1: Filter by completion status if ?completed=true or ?completed=false
  // was passed. If not passed, return all todos regardless of status.
  if (completed !== undefined) {
    result = result.filter((todo) => todo.completed === completed);
  }

  // Step 2: Search by title if ?search=something was passed.
  // toLowerCase on both sides makes the search case-insensitive.
  // "shopping" matches "Go Shopping" and "go shopping".
  if (search) {
    const searchLower = search.toLowerCase();
    result = result.filter((todo) =>
      todo.title.toLowerCase().includes(searchLower)
    );
  }

  // Step 3: Sort by createdAt.
  // asc  = oldest first (smallest timestamp first)
  // desc = newest first (largest timestamp first)
  result.sort((a, b) => {
    const diff = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    return sort === 'asc' ? diff : -diff;
  });

  // Step 4: Pagination.
  // We capture total AFTER filtering and searching so the number reflects
  // how many items actually match — not the total in the whole store.
  const total = result.length;
  const offset = (page - 1) * limit; // page 1 = skip 0, page 2 = skip 10
  const data = result.slice(offset, offset + limit);

  return { data, total, page, limit };
}

// ── Get Single Todo ───────────────────────────────────────────────────────────
// Returns the todo with the matching id, or null if not found.
// Returning null instead of throwing lets the controller decide
// what HTTP response to send — 404 vs 500 are different things.
export function getTodoById(id: string): Todo | null {
  return todos.find((todo) => todo.id === id) ?? null;
}

// ── Create Todo ───────────────────────────────────────────────────────────────
// The server generates the id and createdAt — the client never sets these.
// crypto.randomUUID() is built into Node.js — no library needed.
export function createTodo(input: CreateTodoInput): Todo {
  const newTodo: Todo = {
    id: crypto.randomUUID(),
    title: input.title,
    description: input.description,
    completed: input.completed ?? false,
    createdAt: new Date(),
  };

  todos.push(newTodo);
  return newTodo;
}

// ── Update Todo ───────────────────────────────────────────────────────────────
// We spread the existing todo first, then spread the input on top.
// This means only the fields in input are changed — everything else stays.
// Returns null if the todo does not exist.
export function updateTodo(id: string, input: UpdateTodoInput): Todo | null {
  const index = todos.findIndex((todo) => todo.id === id);
  if (index === -1) return null;

  todos[index] = { ...todos[index], ...input };
  return todos[index];
}

// ── Delete Todo ───────────────────────────────────────────────────────────────
// Returns true if deleted, false if the todo was not found.
// The controller uses this boolean to decide whether to send 204 or 404.
export function deleteTodo(id: string): boolean {
  const index = todos.findIndex((todo) => todo.id === id);
  if (index === -1) return false;

  todos.splice(index, 1);
  return true;
}
