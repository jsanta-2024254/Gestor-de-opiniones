'use strict';

import { Router } from 'express';
import {
    getCommentsByPublication,
    createComment,
    updateComment,
    deleteComment
} from './comment.controller.js';
import { verifyToken } from '../../middlewares/auth.middleware.js';

const router = Router({ mergeParams: true });

// Rutas anidadas bajo /publications/:publicationId/comments
// GET    /api/v1/publications/:publicationId/comments      - Ver comentarios de publicación (público)
// POST   /api/v1/publications/:publicationId/comments      - Comentar (autenticado)

// Rutas directas para editar/eliminar comentario
// PUT    /api/v1/comments/:id   - Editar comentario (solo autor)
// DELETE /api/v1/comments/:id   - Eliminar comentario (solo autor)

router.get('/', getCommentsByPublication);
router.post('/', verifyToken, createComment);

export default router;