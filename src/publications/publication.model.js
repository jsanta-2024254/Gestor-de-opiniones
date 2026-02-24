'use strict';

import mongoose from 'mongoose';

const publicationSchema = mongoose.Schema({
    title: {
        type: String,
        required: [true, 'El título es requerido'],
        trim: true,
        maxLength: [150, 'El título no puede exceder 150 caracteres']
    },
    category: {
        type: String,
        required: [true, 'La categoría es requerida'],
        trim: true,
        maxLength: [80, 'La categoría no puede exceder 80 caracteres']
    },
    content: {
        type: String,
        required: [true, 'El contenido es requerido'],
        trim: true,
        maxLength: [5000, 'El contenido no puede exceder 5000 caracteres']
    },
    author: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true,
    versionKey: false
});

publicationSchema.index({ author: 1 });
publicationSchema.index({ category: 1 });
publicationSchema.index({ createdAt: -1 });

export default mongoose.model('Publication', publicationSchema);