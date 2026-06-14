/**
 * ================================================================
 * CONTROLADOR DE AUTENTICACIÓN
 * ================================================================
 * 
 * Este controlador maneja las peticiones relacionadas con:
 * - Registro de nuevos usuarios
 * - Login de usuarios existentes
 * - Obtención de perfil del usuario autenticado
 * - Cierre de sesión
 * 
 * Todas las funciones son estáticas para no necesidad de instanciar
 * 
 * NOTA: Los errores se pasan a next() para que los maneje el middleware
 *       centralizado de errores (errorHandler)
 * ================================================================
 */

const AppError = require('../../core/utils/AppError');
const KeycloakAdminService = require('../services/keycloackAuthService');
const userSyncService = require('../services/userSyncService');

class AuthController {
  
    /**
     * REGISTRO DE NUEVO USUARIO
     * 
     * Endpoint: POST /api/v1/auth/register
     * 
     * @param {Object} req - Objeto de request de Express
     * @param {Object} res - Objeto de response de Express
     * @param {Function} next - Función next de Express
     */
static async register(req, res, next) {
        try {
            // PASO 1: Extraer datos del body
            const { username, email, password, firstName, lastName, rol } = req.body;

            // PASO 2: Validar campos requeridos
            if ((!username && !email) || !password) {
                throw new AppError('Faltan campos requeridos: email y password son obligatorios', 400);
            }

            // PASO 3: Crear usuario en Keycloak
            const result = await KeycloakAdminService.createUser({
                username: email || username,
                email: email || username,
                firstName: firstName || '',
                lastName: lastName || '',
                password: password,
                rol: rol || 'usuario'
            });

            console.log('Resultado de creación en Keycloak:', result);

            // PASO 4: Sincronizar usuario con base de datos local
            // Guardamos el ID de Keycloak y datos locales (ej: activo)
            const usuarioLocal = await userSyncService.syncFromKeycloak(result, {

                email: email || username,
                nombre: `${firstName || ''} ${lastName || ''}`.trim()
            });

            // PASO 5: Devolver respuesta exitosa
            res.status(201).json({
                success: true,
                message: 'Usuario creado exitosamente',
                data: result
            });

        } catch (error) {
            // PASO 5: Pasar errores al middleware centralizado
            next(error);
        }
    }

    /**
     * LOGIN DE USUARIO
     * 
     * Endpoint: POST /api/v1/auth/login
     * 
     * @param {Object} req - Objeto de request de Express
     * @param {Object} res - Objeto de response de Express
     * @param {Function} next - Función next de Express
     */
    static async login(req, res, next) {
        try {
            // PASO 1: Extraer credenciales
            const { email, password } = req.body;

            // PASO 2: Validar campos requeridos
            if (!email || !password) {
                throw new AppError('Email y password son requeridos', 400);
            }

            // PASO 3: Autenticar con Keycloak
            const result = await KeycloakAdminService.loginUser(email, password);

            // PASO 4: Verificar resultado y devolver respuesta
            // El servicio ya lanza AppError si falla, pero por si acaso
            if (!result.success) {
                throw new AppError(result.error || 'Credenciales inválidas', 401);
            }

            // PASO 5: Devolver respuesta exitosa
            res.json({
                success: true,
                message: 'Login exitoso',
                data: {
                    accessToken: result.accessToken,
                    refreshToken: result.refreshToken,
                    expiresIn: result.expiresIn,
                    user: result.user
                }
            });

        } catch (error) {
            // PASO 6: Pasar errores al middleware centralizado
            next(error);
        }
    }

    /**
     * OBTENER PERFIL DEL USUARIO AUTENTICADO
     * 
     * Endpoint: GET /api/v1/auth/perfil
     * 
     * Requiere: Token JWT válido en el header Authorization
     * 
     * @param {Object} req - Objeto de request de Express (contiene req.kauth)
     * @param {Object} res - Objeto de response de Express
     * @param {Function} next - Función next de Express
     */
    static async getPerfil(req, res, next) {
        try {
            // PASO 1: Extraer usuario del token
            const user = req.user
           0/* req.user = {
                    id: decoded.sub,
                    username: decoded.preferred_username,
                    email: decoded.email,
                    name: decoded.name,
                    givenName: decoded.given_name,
                    familyName: decoded.family_name,
                    emailVerified: decoded.email_verified,
                    roles: decoded.realm_access?.roles || []
                }; */
            // PASO 2: Verificar que hay sesión activa
            if (!user) {
                throw new AppError('No hay sesión activa', 401);
            }

            // PASO 3: Devolver datos del usuario
            res.json({
                success: true,
                data: {
                    id: user.id,
                    username: user.username,
                    email: user.email,
                    name: user.name,
                    givenName: user.given_name,
                    familyName: user.family_name,
                    emailVerified: user.emailVerified,
                    roles: user.roles
                }
            });

        } catch (error) {
            // PASO 4: Pasar errores al middleware centralizado
            next(error);
        }
    }

    /**
     * REFRESCAR TOKEN
     * 
     * Endpoint: POST /api/v1/auth/refresh
     * 
     * @param {Object} req - Objeto de request de Express
     * @param {Object} res - Objeto de response de Express
     * @param {Function} next - Función next de Express
     */
    static async refreshToken(req, res, next) {
        try {
            // PASO 1: Recibir refreshToken del body
            const { refreshToken } = req.body;

            // PASO 2: Validar que existe
            if (!refreshToken) {
                throw new AppError('Refresh token es requerido', 400);
            }

            // PASO 3: Llamar a Keycloak para obtener nuevo access token
            const result = await KeycloakAdminService.refreshAccessToken(refreshToken);
            
            // PASO 4: Verificar resultado
            if (!result.success) {
                throw new AppError(result.error || 'Refresh token inválido', 401);
            }

            // PASO 5: Devolver nuevo token
            res.json({
                success: true,
                data: {
                    accessToken: result.accessToken,
                    expiresIn: result.expiresIn
                }
            });

        } catch (error) {
            // PASO 6: Pasar errores al middleware centralizado
            next(error);
        }
    }

    /**
     * LOGOUT / CIERRE DE SESIÓN
     * 
     * Endpoint: POST /api/v1/auth/logout
     * 
     * @param {Object} req - Objeto de request de Express
     * @param {Object} res - Objeto de response de Express
     * @param {Function} next - Función next de Express
     */
    static async logout(req, res, next) {
        try {
            // PASO 1: Recibir refreshToken del body (opcional)
            const { refreshToken } = req.body;

            // PASO 2: Llamar a Keycloak para cerrar sesión
            if (refreshToken) {
                await KeycloakAdminService.logout(refreshToken);
            }
            
            // PASO 3: Devolver confirmación
            res.json({
                success: true,
                message: 'Sesión cerrada exitosamente'
            });

        } catch (error) {
            // PASO 4: Pasar errores al middleware centralizado
            next(error);
        }
    }
}

module.exports = AuthController;