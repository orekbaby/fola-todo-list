"use strict";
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
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAllTodos = getAllTodos;
exports.getTodoById = getTodoById;
exports.createTodo = createTodo;
exports.updateTodo = updateTodo;
exports.deleteTodo = deleteTodo;
const todoService = __importStar(require("../services/todo.service.js"));
const todo_validator_js_1 = require("../validators/todo.validator.js");
// ── GET /api/v1/todos ─────────────────────────────────────────────────────────
// Returns all todos, with optional filtering, searching, sorting, pagination.
// req.query contains the query string params — ?completed=true&page=1 etc.
// We validate and parse them through TodoQuerySchema before using them.
async function getAllTodos(req, res, next) {
    try {
        const filters = todo_validator_js_1.TodoQuerySchema.parse(req.query);
        const { data, total, page, limit } = todoService.getTodos(filters);
        res.json({
            success: true,
            data,
            pagination: { page, limit, total },
        });
    }
    catch (err) {
        next(err);
    }
}
// ── GET /api/v1/todos/:id ─────────────────────────────────────────────────────
// Returns a single todo by its ID.
// req.params.id is the :id part from the URL — /todos/abc123 → id = "abc123"
// If the service returns null, the todo does not exist — send 404.
async function getTodoById(req, res, next) {
    try {
        const todo = todoService.getTodoById(req.params.id);
        if (!todo) {
            res.status(404).json({ success: false, message: 'Todo not found' });
            return;
        }
        res.json({ success: true, data: todo });
    }
    catch (err) {
        next(err);
    }
}
// ── POST /api/v1/todos ────────────────────────────────────────────────────────
// Creates a new todo.
// req.body is already validated by the validate middleware on the route —
// so by the time we get here, we know the data is clean and correctly shaped.
// 201 Created is the correct status code when something new is created.
async function createTodo(req, res, next) {
    try {
        const todo = todoService.createTodo(req.body);
        res.status(201).json({ success: true, data: todo });
    }
    catch (err) {
        next(err);
    }
}
// ── PATCH /api/v1/todos/:id ───────────────────────────────────────────────────
// Updates one or more fields on an existing todo.
// PATCH means partial update — you only send the fields you want to change.
// If the todo does not exist, send 404.
async function updateTodo(req, res, next) {
    try {
        const todo = todoService.updateTodo(req.params.id, req.body);
        if (!todo) {
            res.status(404).json({ success: false, message: 'Todo not found' });
            return;
        }
        res.json({ success: true, data: todo });
    }
    catch (err) {
        next(err);
    }
}
// ── DELETE /api/v1/todos/:id ──────────────────────────────────────────────────
// Deletes a todo by its ID.
// 204 No Content is the correct status for a successful delete —
// there is nothing to send back because the resource no longer exists.
// If the todo does not exist, send 404.
async function deleteTodo(req, res, next) {
    try {
        const todo = todoService.getTodoById(req.params.id);
        const deleted = todoService.deleteTodo(req.params.id);
        if (!deleted) {
            res.status(404).json({ success: false, message: 'Todo not found' });
            return;
        }
        res.sendStatus(204);
    }
    catch (err) {
        next(err);
    }
}
