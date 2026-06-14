/**
 * ================================================================
 * CONTROLADOR DE USUARIOS - SYNC DB Y KEYCLOACK
 * ================================================================
 * 
 * Endpoints para gestionar usuarios (solo admin)
 * 
 */

const UserService = require('../services/userServices');
const AppError = require('../../core/utils/AppError');

class UserController {
    
    /**
     * LISTAR TODOS LOS USUARIOS
     * ================================================================
     * 
     * GET /api/v1/usuarios
     * Requiere: rol 'admin'
     */
    static async getAllUsers(req, res, next) {
        try {
            const { search, email } = req.query;
            const users = await UserService.getAllUsersFromKeycloak({ search, email });
            
            res.json({
                success: true,
                count: users.length,
                data: users
            });
        } catch (error) {
            next(error);
        }
    }
    
    /**
     * OBTENER USUARIO POR ID
     * ================================================================
     * 
     * GET /api/v1/usuarios/:id
     * Requiere: rol 'admin'
     */
    static async getUserById(req, res, next) {
        try {
            const { id } = req.params;
            const user = await UserService.getUserById(id);
            
            res.json({
                success: true,
                data: user
            });
        } catch (error) {
            next(error);
        }
    }
    
    /**
     * ACTUALIZAR USUARIO
     * ================================================================
     * 
     * PUT /api/v1/usuarios/:id
     * Requiere: rol 'admin'
     */
    static async updateUser(req, res, next) {
        try {
            const { id } = req.params;
            const { firstName, lastName, email, enabled } = req.body;
            
            const updatedUser = await UserService.updateUserInKeycloak(id, {
                firstName,
                lastName,
                email,
                enabled
            });
            
            res.json({
                success: true,
                message: 'Usuario actualizado exitosamente',
                data: updatedUser
            });
        } catch (error) {
            next(error);
        }
    }
    
    /**
     * CAMBIAR ESTADO LOCAL DEL USUARIO
     * ================================================================
     * 
     * PATCH /api/v1/usuarios/:id/toggle-active
     * Requiere: rol 'admin'
     */
    static async toggleLocalActive(req, res, next) {
        try {
            const { id } = req.params;
            const { activo } = req.body;
            
            if (activo === undefined) {
                throw new AppError('El campo "activo" es requerido', 400);
            }
            
            const user = await UserService.setLocalActiveStatus(id, activo);
            
            res.json({
                success: true,
                message: `Usuario ${activo ? 'activado' : 'desactivado'} localmente`,
                data: user
            });
        } catch (error) {
            next(error);
        }
    }
    
    /**
     * ELIMINAR USUARIO
     * ================================================================
     * 
     * DELETE /api/v1/usuarios/:id
     * Requiere: rol 'admin'
     */
    static async deleteUser(req, res, next) {
        try {
            const { id } = req.params;
            
            await UserService.deleteUserInKeycloak(id);
            
            res.json({
                success: true,
                message: 'Usuario eliminado exitosamente'
            });
        } catch (error) {
            next(error);
        }
    }
}

module.exports = UserController;