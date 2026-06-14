"use strict";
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
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const todo_controller_js_1 = require("../controllers/todo.controller.js");
const validate_js_1 = require("../middleware/validate.js");
const todo_validator_js_1 = require("../validators/todo.validator.js");
const router = (0, express_1.Router)();
// GET /api/v1/todos
// No validation middleware here — query params are validated inside the controller.
router.get('/', todo_controller_js_1.getAllTodos);
// GET /api/v1/todos/:id
router.get('/:id', todo_controller_js_1.getTodoById);
// POST /api/v1/todos
// validate(CreateTodoSchema) runs first — if body is invalid, controller never runs.
router.post('/', (0, validate_js_1.validate)(todo_validator_js_1.CreateTodoSchema), todo_controller_js_1.createTodo);
// PATCH /api/v1/todos/:id
// validate(UpdateTodoSchema) runs first — all fields optional but still validated.
router.patch('/:id', (0, validate_js_1.validate)(todo_validator_js_1.UpdateTodoSchema), todo_controller_js_1.updateTodo);
// DELETE /api/v1/todos/:id
router.delete('/:id', todo_controller_js_1.deleteTodo);
exports.default = router;
