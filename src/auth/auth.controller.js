'use strict';

import User from '../clientes/clientes.model.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

// Login con email o username
export const login = async (req, res) => {
    try {
        const { identifier, password } = req.body;

        if (!identifier || !password) {
            return res.status(400).json({
                success: false,
                message: 'El identificador (email o username) y contraseña son requeridos'
            });
        }

        // Buscar por email o username
        const user = await User.findOne({
            $or: [
                { email: identifier.toLowerCase() },
                { username: identifier.toLowerCase() }
            ],
            isActive: true
        });

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Credenciales inválidas'
            });
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: 'Credenciales inválidas'
            });
        }

        const token = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
        );

        const userResponse = user.toObject();
        delete userResponse.password;

        res.status(200).json({
            success: true,
            message: 'Inicio de sesión exitoso',
            data: {
                token,
                user: userResponse
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error al iniciar sesión',
            error: error.message
        });
    }
};

// Ver perfil propio
export const getProfile = async (req, res) => {
    try {
        res.status(200).json({
            success: true,
            data: req.user
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error al obtener el perfil',
            error: error.message
        });
    }
};

// Editar perfil (nombre, username, dirección, etc.)
export const updateProfile = async (req, res) => {
    try {
        const userId = req.user._id;
        const updateData = req.body;

        // No permitir cambiar DPI ni rol
        delete updateData.dpi;
        delete updateData.role;

        // Si quiere cambiar password
        if (updateData.newPassword) {
            if (!updateData.currentPassword) {
                return res.status(400).json({
                    success: false,
                    message: 'Debe proporcionar la contraseña actual para cambiarla'
                });
            }

            const user = await User.findById(userId);
            const isValid = await bcrypt.compare(updateData.currentPassword, user.password);

            if (!isValid) {
                return res.status(400).json({
                    success: false,
                    message: 'La contraseña actual es incorrecta'
                });
            }

            const salt = await bcrypt.genSalt(10);
            updateData.password = await bcrypt.hash(updateData.newPassword, salt);
        }

        delete updateData.currentPassword;
        delete updateData.newPassword;

        const updatedUser = await User.findByIdAndUpdate(
            userId,
            updateData,
            { new: true, runValidators: true }
        ).select('-password');

        res.status(200).json({
            success: true,
            message: 'Perfil actualizado exitosamente',
            data: updatedUser
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: 'Error al actualizar el perfil',
            error: error.message
        });
    }
};