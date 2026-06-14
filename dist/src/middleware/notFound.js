"use strict";
// ─────────────────────────────────────────────────────────────────────────────
// FILE: src/middleware/notFound.ts
//
// WHY THIS FILE EXISTS:
// If a request comes in for a route that does not exist — like GET /random —
// Express would normally send a plain HTML "Cannot GET /random" response.
// That is inconsistent with the JSON responses the rest of the API sends.
//
// This middleware is registered AFTER all routes. If a request reaches here
// it means nothing above matched it — so we return a clean 404 JSON response.
// ─────────────────────────────────────────────────────────────────────────────
Object.defineProperty(exports, "__esModule", { value: true });
exports.notFound = notFound;
function notFound(req, res) {
    res.status(404).json({
        success: false,
        message: `Cannot ${req.method} ${req.url}`,
    });
}
