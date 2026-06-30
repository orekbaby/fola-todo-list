// ─────────────────────────────────────────────────────────────────────────────
// FILE: src/routes/auth.routes.ts
//
// WHY THIS FILE EXISTS:
// Same pattern as todo.routes.ts — just paths, validation middleware,
// and controller references. No logic.
//
// NOTICE: authLimiter is attached to register and login specifically —
// these are the endpoints brute force attacks target. We do NOT rate-limit
// refresh-token or logout the same way since they require an already-issued
// token to reach (refresh) or have minimal abuse value (logout).
// ─────────────────────────────────────────────────────────────────────────────

import { Router } from 'express';
import { register, login, refreshToken, logout } from '../controllers/auth.controller';
import { validate } from '../middleware/validate';
import { authLimiter } from '../middleware/rate-limit';
import { LoginSchema, RefreshTokenSchema, RegisterSchema } from '../validators/auth.validators';




const router = Router();

router.post('/register', authLimiter, validate(RegisterSchema), register);
router.post('/login', authLimiter, validate(LoginSchema), login);
router.post('/refresh-token', validate(RefreshTokenSchema), refreshToken);
router.post('/logout', logout);

export default router;
