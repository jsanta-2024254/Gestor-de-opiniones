'use strict';

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { dbConnection } from './db.js';

// --- Rutas ---
import authRoutes from '../src/auth/auth.routes.js';
import userRoutes from '../src/clientes/clientes.routes.js';
import publicationRoutes from '../src/publications/publication.routes.js';
import commentNestedRoutes from '../src/comments/comment.routes.js';
import commentRoutes from '../src/comments/comment-standalone.routes.js';

const BASE_PATH = '/Opiniones/Proyecto';

const middlewares = (app) => {
    app.use(express.urlencoded({ extended: false, limit: '10mb' }));
    app.use(express.json({ limit: '10mb' }));
    app.use(cors());
    app.use(helmet());
    app.use(morgan(process.env.NODE_ENV === 'development' ? 'dev' : 'combined'));
};

const routes = (app) => {
    // Auth: login, perfil
    app.use(`${BASE_PATH}/auth`, authRoutes);

    // Usuarios (registro)
    app.use(`${BASE_PATH}/users`, userRoutes);

    // Publicaciones
    app.use(`${BASE_PATH}/publications`, publicationRoutes);

    // Comentarios anidados bajo publicaciones
    // GET  /api/v1/publications/:publicationId/comments
    // POST /api/v1/publications/:publicationId/comments
    app.use(`${BASE_PATH}/publications/:publicationId/comments`, commentNestedRoutes);

    // Comentarios editar/eliminar directos
    // PUT    /api/v1/comments/:id
    // DELETE /api/v1/comments/:id
    app.use(`${BASE_PATH}/comments`, commentRoutes);

    // Health check
    app.get(`${BASE_PATH}/health`, (req, res) => {
        res.status(200).json({
            status: 'Healthy',
            timestamp: new Date().toISOString(),
            service: 'Sistema de Opiniones - Facebook Like'
        });
    });

    // 404
    app.use((req, res) => {
        res.status(404).json({ success: false, message: 'Ruta no encontrada' });
    });
};

export const initServer = async () => {
    const app = express();
    const PORT = process.env.PORT || 3005;
    app.set('trust proxy', 1);

    try {
        await dbConnection();
        middlewares(app);
        routes(app);

        app.listen(PORT, () => {
            console.log(`Servidor corriendo en puerto ${PORT}`);
            console.log(`Health: http://localhost:${PORT}${BASE_PATH}/health`);
        });
    } catch (err) {
        console.error(`Error al iniciar el servidor: ${err.message}`);
        process.exit(1);
    }
};