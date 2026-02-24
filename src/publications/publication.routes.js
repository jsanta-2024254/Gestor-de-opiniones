'use strict';

import { Router } from 'express';
import {
    getPublications,
    getPublicationById,
    createPublication,
    updatePublication,
    deletePublication
} from './publication.controller.js';
import { verifyToken } from '../../middlewares/auth.middleware.js';

const router = Router();

// GET    /api/v1/publications          - Listar publicaciones (público)
// GET    /api/v1/publications/:id      - Ver publicación (público)
// POST   /api/v1/publications          - Crear publicación (autenticado)
// PUT    /api/v1/publications/:id      - Editar publicación (solo autor)
// DELETE /api/v1/publications/:id      - Eliminar publicación (solo autor)

router.get('/', getPublications);
router.get('/:id', getPublicationById);
router.post('/', verifyToken, createPublication);
router.put('/:id', verifyToken, updatePublication);
router.delete('/:id', verifyToken, deletePublication);

export default router;