/**
 * ================================================================
 * SERVICIO DE USUARIOS
 * ================================================================
 * 
 * Este servicio orquesta las operaciones entre Keycloak y nuestra BD local.
 * 
 * Responsabilidades:
 * - Obtener usuarios desde Keycloak (vía KeycloakAdminService)
 * - Sincronizar usuarios con BD local
 * - Gestionar estado local de usuarios (activo/inactivo)
 * - Cachear/buscar usuarios localmente
 * 
 * ================================================================
 */

const KeycloakAdminService = require('./keycloackAuthService');
const Usuario = require('../models/Usuario');
const AppError = require('../../core/utils/AppError');

class UserService {
    
    /**
     * OBTENER TODOS LOS USUARIOS DESDE KEYCLOAK
     * ================================================================
     * 
     * @param {Object} filters - Filtros opcionales
     * @param {string} filters.search - Búsqueda por email o nombre
     * @param {string} filters.rol - Filtrar por rol
     * @returns {Promise<Array>} - Lista de usuarios
     */
    static async getAllUsersFromKeycloak(filters = {}) {
        // PASO 1: Obtener token de administrador
        const token = await KeycloakAdminService.obtenerTokenAdmin();
        
        // PASO 2: Construir URL con filtros
        let url = `${KeycloakAdminService.keycloakUrl}/admin/realms/${KeycloakAdminService.realm}/users`;
        
        const queryParams = [];
        if (filters.search) {
            queryParams.push(`search=${encodeURIComponent(filters.search)}`);
        }
        if (filters.email) {
            queryParams.push(`email=${encodeURIComponent(filters.email)}`);
        }
        if (queryParams.length > 0) {
            url += `?${queryParams.join('&')}`;
        }
        
        // PASO 3: Hacer petición a Keycloak
        const response = await fetch(url, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (!response.ok) {
            throw new AppError(`Error obteniendo usuarios de Keycloak: ${response.status}`, 500);
        }
        
        const users = await response.json();
        
        // PASO 4: Enriquecer con datos locales (activo, etc.)
        const usersWithLocalData = await Promise.all(
            users.map(async (user) => {
                const localUser = await Usuario.findByPk(user.id);
                return {
                    id: user.id,
                    username: user.username,
                    email: user.email,
                    firstName: user.firstName,
                    lastName: user.lastName,
                    enabled: user.enabled,
                    roles: user.realm_access?.roles || [],
                    activo: localUser ? localUser.activo : true,  // Estado local
                    createdAt: user.createdTimestamp,
                    localCreatedAt: localUser?.createdAt || null
                };
            })
        );
        
        return usersWithLocalData;
    }
    
    /**
     * OBTENER USUARIO POR ID
     * ================================================================
     * 
     * @param {string} userId - ID del usuario en Keycloak
     * @returns {Promise<Object>} - Datos completos del usuario
     */
    static async getUserById(userId) {
        // PASO 1: Buscar en Keycloak
        const token = await KeycloakAdminService.obtenerTokenAdmin();
        const url = `${KeycloakAdminService.keycloakUrl}/admin/realms/${KeycloakAdminService.realm}/users/${userId}`;
        
        const response = await fetch(url, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (!response.ok) {
            if (response.status === 404) {
                throw new AppError(`Usuario no encontrado: ${userId}`, 404);
            }
            throw new AppError(`Error obteniendo usuario: ${response.status}`, 500);
        }
        
        const user = await response.json();
        
        // PASO 2: Enriquecer con datos locales
        const localUser = await Usuario.findByPk(userId);
        if (!localUser) throw new AppError(`Usuario no encontrado: ${userId} en DB LOCAL - NO SYNC`, 404);
        
        return {
            id: user.id,
            username: user.username,
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            enabled: user.enabled,
            roles: user.realm_access?.roles || [],
            activo: localUser ? localUser.activo : true,
            createdAt: user.createdTimestamp,
            localCreatedAt: localUser?.createdAt || null
        };
    }
    
    /**
     * OBTENER USUARIO POR EMAIL
     * ================================================================
     * 
     * @param {string} email - Email del usuario
     * @returns {Promise<Object|null>} - Usuario o null
     */
    static async getUserByEmail(email) {
        const token = await KeycloakAdminService.obtenerTokenAdmin();
        const userId = await KeycloakAdminService.findUserIdByEmail(email, token);
        
        if (!userId) {
            return null;
        }
        
        return await this.getUserById(userId);
    }
    
    /**
     * ACTUALIZAR USUARIO EN KEYCLOAK
     * ================================================================
     * 
     * @param {string} userId - ID del usuario
     * @param {Object} userData - Datos a actualizar
     * @returns {Promise<Object>} - Usuario actualizado
     */
    static async updateUserInKeycloak(userId, userData) {
        const token = await KeycloakAdminService.obtenerTokenAdmin();
        
        const url = `${KeycloakAdminService.keycloakUrl}/admin/realms/${KeycloakAdminService.realm}/users/${userId}`;
        
        // Construir payload con los campos a actualizar
        const payload = {};
        if (userData.firstName !== undefined) payload.firstName = userData.firstName;
        if (userData.lastName !== undefined) payload.lastName = userData.lastName;
        if (userData.email !== undefined) payload.email = userData.email;
        if (userData.enabled !== undefined) payload.enabled = userData.enabled;
        
        const response = await fetch(url, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(payload)
        });
        
        if (!response.ok) {
            throw new AppError(`Error actualizando usuario: ${response.status}`, 500);
        }
        
        return await this.getUserById(userId);
    }
    
    /**
     * ELIMINAR USUARIO EN KEYCLOAK
     * ================================================================
     * 
     * @param {string} userId - ID del usuario
     * @returns {Promise<void>}
     */
    static async deleteUserInKeycloak(userId) {
        const token = await KeycloakAdminService.obtenerTokenAdmin();
        
        const url = `${KeycloakAdminService.keycloakUrl}/admin/realms/${KeycloakAdminService.realm}/users/${userId}`;
        
        const response = await fetch(url, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (!response.ok && response.status !== 404) {
            throw new AppError(`Error eliminando usuario: ${response.status}`, 500);
        }
        
        // También eliminar registro local si existe
        const localUser = await Usuario.findByPk(userId);
        if (localUser) {
            await localUser.destroy();
        }
    }
    
    /**
     * CAMBIAR ESTADO LOCAL DEL USUARIO (activo/inactivo)
     * ================================================================
     * 
     * Esto NO afecta a Keycloak, es solo para nuestra app
     * 
     * @param {string} userId - ID del usuario
     * @param {boolean} activo - Estado a establecer
     * @returns {Promise<Object>} - Usuario actualizado
     */
    static async setLocalActiveStatus(userId, activo) {
        let localUser = await Usuario.findByPk(userId);
        
        if (!localUser) {
            // Si no existe en BD local, lo creamos
            localUser = await Usuario.create({
                id: userId,
                activo: activo
            });
        } else {
            await localUser.update({ activo });
        }
        
        // Obtener datos completos de Keycloak para la respuesta
        const keycloakUser = await this.getUserById(userId);
        
        return {
            ...keycloakUser,
            activo: localUser.activo
        };
    }
    
    /**
     * SINCRONIZAR USUARIO CON BD LOCAL
     * ================================================================
     * 
     * @param {string} userId - ID del usuario en Keycloak
     * @param {Object} userData - Datos del usuario (opcional)
     * @returns {Promise<Object>} - Usuario sincronizado
     */
    static async syncToLocal(userId, userData = {}) {
        let localUser = await Usuario.findByPk(userId);
        
        if (!localUser) {
            localUser = await Usuario.create({
                id: userId,
                activo: true
            });
            console.log(`Usuario sincronizado localmente: ${userId}`);
        }
        
        return await this.getUserById(userId);
    }
}

module.exports = UserService;