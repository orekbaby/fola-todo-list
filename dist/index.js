"use strict";
// ─────────────────────────────────────────────────────────────────────────────
// FILE: src/index.ts
//
// WHY THIS FILE EXISTS:
// This is the entry point — the first file Node runs when you do npm run dev.
// Its only job is to start the server on a port.
//
// WHY app IS SEPARATE FROM THIS FILE:
// Keeping the Express app in app.ts and the server.listen here means
// you can import app in tests without starting a real server.
// If listen were inside app.ts, every test that imports app would
// accidentally start a server on port 3000.
// ─────────────────────────────────────────────────────────────────────────────
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const app_js_1 = __importDefault(require("./app.js"));
const PORT = process.env.PORT ?? 3000;
app_js_1.default.listen(PORT, () => {
    console.log(`\nTodo Ak unning`);
    console.log(`Server  → http://localhost:${PORT}`);
    console.log(`API     → http://localhost:${PORT}/api/v1/todos`);
    console.log(`Docs    → http://localhost:${PORT}/docs\n`);
});
