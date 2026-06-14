"use strict";
// ─────────────────────────────────────────────────────────────────────────────
// FILE: src/app.ts
//
// WHY THIS FILE EXISTS:
// This file creates and configures the Express app but does NOT start it.
// It is separate from index.ts so that tests can import the app
// without actually starting the server on a port.
//
// THE ORDER OF EVERYTHING HERE MATTERS.
// Express processes middleware and routes in registration order.
// Body parser must come first. Routes in the middle. 404 and error last.
// ─────────────────────────────────────────────────────────────────────────────
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const swagger_ui_express_1 = __importDefault(require("swagger-ui-express"));
const todo_routes_js_1 = __importDefault(require("./routes/todo.routes.js"));
const errorHandler_js_1 = require("./middleware/errorHandler.js");
const notFound_js_1 = require("./middleware/notFound.js");
const config_js_1 = require("./swagger/config.js");
const app = (0, express_1.default)();
// ── 1. Body parser ────────────────────────────────────────────────────────────
// Parses incoming JSON request bodies so req.body is available.
// Without this, req.body is undefined everywhere.
// Must be registered before any route that reads req.body.
app.use(express_1.default.json());
// ── 2. CORS ───────────────────────────────────────────────────────────────────
// Allows the browser to call this API from a different origin.
// In production you would specify the exact frontend URL instead of allowing all.
app.use((0, cors_1.default)());
// ── 3. Swagger documentation ──────────────────────────────────────────────────
// Mounts the interactive API docs at /docs.
// Visit http://localhost:3000/docs to see and test all endpoints.
app.use('/docs', swagger_ui_express_1.default.serve, swagger_ui_express_1.default.setup(config_js_1.swaggerDocument));
// ── 4. API routes — versioned ─────────────────────────────────────────────────
// Mounting the router at /api/v1/todos means every route inside todoRouter
// is automatically prefixed with /api/v1/todos.
//
// So router.get('/')    becomes GET  /api/v1/todos
// And router.get('/:id') becomes GET  /api/v1/todos/:id
//
// When we build v2, we just add: app.use('/api/v2/todos', v2Router)
// The v1 routes keep working — old clients never break.
app.use('/api/v1/todos', todo_routes_js_1.default);
// ── 5. 404 handler ────────────────────────────────────────────────────────────
// Any request that reaches here did not match any route above.
// We send a clean JSON 404 instead of Express's default HTML response.
app.use(notFound_js_1.notFound);
// ── 6. Error handler — ALWAYS last ───────────────────────────────────────────
// Catches any error passed via next(err) from anywhere in the app.
// Four parameters tells Express this is an error handler.
app.use(errorHandler_js_1.errorHandler);
exports.default = app;
