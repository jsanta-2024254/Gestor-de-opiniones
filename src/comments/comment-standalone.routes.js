'use strict';

import { Router } from 'express';
import {
    updateComment,
    deleteComment
} from './comment.controller.js';
import { verifyToken } from '../../middlewares/auth.middleware.js';

const router = Router();

// PUT    /api/v1/comments/:id   - Editar comentario (solo autor)
// DELETE /api/v1/comments/:id   - Eliminar comentario (solo autor)

router.put('/:id', verifyToken, updateComment);
router.delete('/:id', verifyToken, deleteComment);

export default router;