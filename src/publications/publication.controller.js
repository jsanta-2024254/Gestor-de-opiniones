'use strict';

import Publication from './publication.model.js';

// Listar todas las publicaciones activas
export const getPublications = async (req, res) => {
    try {
        const { page = 1, limit = 10, category } = req.query;

        const filter = { isActive: true };
        if (category) filter.category = new RegExp(category, 'i');

        const publications = await Publication.find(filter)
            .populate('author', 'name username')
            .sort({ createdAt: -1 })
            .skip((parseInt(page) - 1) * parseInt(limit))
            .limit(parseInt(limit));

        const total = await Publication.countDocuments(filter);

        res.status(200).json({
            success: true,
            data: publications,
            pagination: {
                currentPage: parseInt(page),
                totalPages: Math.ceil(total / parseInt(limit)),
                totalItems: total,
                limit: parseInt(limit)
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error al obtener las publicaciones',
            error: error.message
        });
    }
};

// Obtener publicación por ID
export const getPublicationById = async (req, res) => {
    try {
        const { id } = req.params;

        const publication = await Publication.findOne({ _id: id, isActive: true })
            .populate('author', 'name username');

        if (!publication) {
            return res.status(404).json({
                success: false,
                message: 'Publicación no encontrada'
            });
        }

        res.status(200).json({
            success: true,
            data: publication
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error al obtener la publicación',
            error: error.message
        });
    }
};

// Crear publicación
export const createPublication = async (req, res) => {
    try {
        const { title, category, content } = req.body;

        if (!title || !category || !content) {
            return res.status(400).json({
                success: false,
                message: 'El título, categoría y contenido son requeridos'
            });
        }

        const publication = new Publication({
            title,
            category,
            content,
            author: req.user._id
        });

        await publication.save();
        await publication.populate('author', 'name username');

        res.status(201).json({
            success: true,
            message: 'Publicación creada exitosamente',
            data: publication
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: 'Error al crear la publicación',
            error: error.message
        });
    }
};

// Editar publicación (solo el autor)
export const updatePublication = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, category, content } = req.body;

        const publication = await Publication.findOne({ _id: id, isActive: true });

        if (!publication) {
            return res.status(404).json({
                success: false,
                message: 'Publicación no encontrada'
            });
        }

        // Verificar que sea el autor
        if (publication.author.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'No tienes permiso para editar esta publicación'
            });
        }

        if (title) publication.title = title;
        if (category) publication.category = category;
        if (content) publication.content = content;

        await publication.save();
        await publication.populate('author', 'name username');

        res.status(200).json({
            success: true,
            message: 'Publicación actualizada exitosamente',
            data: publication
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: 'Error al actualizar la publicación',
            error: error.message
        });
    }
};

// Eliminar publicación (soft delete, solo el autor)
export const deletePublication = async (req, res) => {
    try {
        const { id } = req.params;

        const publication = await Publication.findOne({ _id: id, isActive: true });

        if (!publication) {
            return res.status(404).json({
                success: false,
                message: 'Publicación no encontrada'
            });
        }

        // Verificar que sea el autor
        if (publication.author.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'No tienes permiso para eliminar esta publicación'
            });
        }

        publication.isActive = false;
        await publication.save();

        res.status(200).json({
            success: true,
            message: 'Publicación eliminada exitosamente'
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error al eliminar la publicación',
            error: error.message
        });
    }
};