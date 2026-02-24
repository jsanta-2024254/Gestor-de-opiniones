'use strict';

import Comment from './comment.model.js';
import Publication from '../publications/publication.model.js';

// Obtener comentarios de una publicación
export const getCommentsByPublication = async (req, res) => {
    try {
        const { publicationId } = req.params;
        const { page = 1, limit = 10 } = req.query;

        // Verificar que la publicación existe
        const publication = await Publication.findOne({ _id: publicationId, isActive: true });
        if (!publication) {
            return res.status(404).json({
                success: false,
                message: 'Publicación no encontrada'
            });
        }

        const comments = await Comment.find({ publication: publicationId, isActive: true })
            .populate('author', 'name username')
            .sort({ createdAt: -1 })
            .skip((parseInt(page) - 1) * parseInt(limit))
            .limit(parseInt(limit));

        const total = await Comment.countDocuments({ publication: publicationId, isActive: true });

        res.status(200).json({
            success: true,
            data: comments,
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
            message: 'Error al obtener los comentarios',
            error: error.message
        });
    }
};

// Crear comentario en una publicación
export const createComment = async (req, res) => {
    try {
        const { publicationId } = req.params;
        const { content } = req.body;

        if (!content) {
            return res.status(400).json({
                success: false,
                message: 'El contenido del comentario es requerido'
            });
        }

        // Verificar que la publicación existe y está activa
        const publication = await Publication.findOne({ _id: publicationId, isActive: true });
        if (!publication) {
            return res.status(404).json({
                success: false,
                message: 'Publicación no encontrada'
            });
        }

        const comment = new Comment({
            content,
            publication: publicationId,
            author: req.user._id
        });

        await comment.save();
        await comment.populate('author', 'name username');

        res.status(201).json({
            success: true,
            message: 'Comentario creado exitosamente',
            data: comment
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: 'Error al crear el comentario',
            error: error.message
        });
    }
};

// Editar comentario (solo el autor)
export const updateComment = async (req, res) => {
    try {
        const { id } = req.params;
        const { content } = req.body;

        if (!content) {
            return res.status(400).json({
                success: false,
                message: 'El contenido es requerido'
            });
        }

        const comment = await Comment.findOne({ _id: id, isActive: true });

        if (!comment) {
            return res.status(404).json({
                success: false,
                message: 'Comentario no encontrado'
            });
        }

        // Verificar que sea el autor
        if (comment.author.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'No tienes permiso para editar este comentario'
            });
        }

        comment.content = content;
        await comment.save();
        await comment.populate('author', 'name username');

        res.status(200).json({
            success: true,
            message: 'Comentario actualizado exitosamente',
            data: comment
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: 'Error al actualizar el comentario',
            error: error.message
        });
    }
};

// Eliminar comentario (soft delete, solo el autor)
export const deleteComment = async (req, res) => {
    try {
        const { id } = req.params;

        const comment = await Comment.findOne({ _id: id, isActive: true });

        if (!comment) {
            return res.status(404).json({
                success: false,
                message: 'Comentario no encontrado'
            });
        }

        // Verificar que sea el autor
        if (comment.author.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'No tienes permiso para eliminar este comentario'
            });
        }

        comment.isActive = false;
        await comment.save();

        res.status(200).json({
            success: true,
            message: 'Comentario eliminado exitosamente'
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error al eliminar el comentario',
            error: error.message
        });
    }
};