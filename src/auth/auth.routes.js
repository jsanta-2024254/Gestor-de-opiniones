'use strict';

import { Router } from 'express';
import { login, getProfile, updateProfile } from './auth.controller.js';
import { verifyToken } from '../../middlewares/auth.middleware.js';

const router = Router();

// POST /api/v1/auth/login
router.post('/login', login);

// GET /api/v1/auth/profile  (requiere token)
router.get('/profile', verifyToken, getProfile);

// PUT /api/v1/auth/profile  (requiere token)
router.put('/profile', verifyToken, updateProfile);

export default router;