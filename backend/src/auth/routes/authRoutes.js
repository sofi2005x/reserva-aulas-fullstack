/**
 * ================================================================
 * RUTAS DE AUTENTICACIÓN
 * ================================================================
 * 
 * BASE URL: /api/v1/auth
 * 
 * ENDPOINTS DISPONIBLES:
 * ================================================================
 * 
 * 1. POST  ${BASE_URL}/register  - Registro de nuevo usuario
 * 2. POST  ${BASE_URL}/login     - Inicio de sesión
 * 3. POST  ${BASE_URL}/refresh   - Renovar access token
 * 4. GET   ${BASE_URL}/perfil    - Obtener perfil (requiere token)
 * 5. POST  ${BASE_URL}/logout    - Cierre de sesión
 * 
 * ================================================================
 */

const express = require('express');
const router = express.Router();

// Importar controlador
const AuthController = require('../controllers/authController');

// Importar middleware de autenticación propio
const AuthMiddleware = require('../middleware/authMiddleware');

// ================================================================
// DEFINIR BASE_URL
// ================================================================
const BASE_URL = '/api/v1/auth';

// ================================================================
// ENDPOINTS PÚBLICOS (no requieren autenticación)
// ================================================================

/**
 * POST ${BASE_URL}/register
 * ------------------------------------------------------------
 * Registra un nuevo usuario en Keycloak
 * 
 * URL completa: POST /api/v1/auth/register
 * 
 * Body esperado:
 * {
 *   "email": "usuario@ejemplo.com",
 *   "password": "contraseña123",
 *   "firstName": "Nombre", (opcional)
 *   "lastName": "Apellido", (opcional)
 *   "rol": "usuario" (opcional, por defecto 'usuario')
 * }
 * 
 * Respuesta exitosa (201):
 * {
 *   "success": true,
 *   "message": "Usuario creado exitosamente",
 *   "data": { "userId": "...", "email": "...", "rol": "..." }
 * }
 */
router.post(`${BASE_URL}/register`, AuthController.register);

/**
 * POST ${BASE_URL}/login
 * ------------------------------------------------------------
 * Autentica un usuario y devuelve tokens de acceso
 * 
 * URL completa: POST /api/v1/auth/login
 * 
 * Body esperado:
 * {
 *   "email": "usuario@ejemplo.com",
 *   "password": "contraseña123"
 * }
 * 
 * Respuesta exitosa (200):
 * {
 *   "success": true,
 *   "message": "Login exitoso",
 *   "data": {
 *     "accessToken": "eyJ...",
 *     "refreshToken": "eyJ...",
 *     "expiresIn": 300,
 *     "user": { "id": "...", "email": "...", "roles": [...] }
 *   }
 * }
 */
router.post(`${BASE_URL}/login`, AuthController.login);

/**
 * POST ${BASE_URL}/refresh
 * ------------------------------------------------------------
 * Renueva el access token usando un refresh token válido
 * 
 * URL completa: POST /api/v1/auth/refresh
 * 
 * Body esperado:
 * {
 *   "refreshToken": "eyJ..."
 * }
 * 
 * Respuesta exitosa (200):
 * {
 *   "success": true,
 *   "data": { "accessToken": "eyJ...", "expiresIn": 300 }
 * }
 */
router.post(`${BASE_URL}/refresh`, AuthController.refreshToken);

// ================================================================
// ENDPOINTS PROTEGIDOS (requieren autenticación)
// ================================================================

/**
 * GET ${BASE_URL}/perfil
 * ------------------------------------------------------------
 * Obtiene la información del usuario autenticado
 * 
 * URL completa: GET /api/v1/auth/perfil
 * 
 * Headers requeridos:
 *   Authorization: Bearer <accessToken>
 * 
 * Respuesta exitosa (200):
 * {
 *   "success": true,
 *   "data": {
 *     "id": "uuid",
 *     "username": "usuario",
 *     "email": "usuario@ejemplo.com",
 *     "name": "Nombre Apellido",
 *     "roles": ["usuario", "..."]
 *   }
 * }
 */
router.get(`${BASE_URL}/perfil`, 
    AuthMiddleware.authenticate, 
    AuthController.getPerfil
);

/**
 * POST ${BASE_URL}/logout
 * ------------------------------------------------------------
 * Cierra la sesión del usuario e invalida el refresh token
 * 
 * URL completa: POST /api/v1/auth/logout
 * 
 * Body esperado (opcional):
 * {
 *   "refreshToken": "eyJ..."
 * }
 * 
 * Respuesta exitosa (200):
 * {
 *   "success": true,
 *   "message": "Sesión cerrada exitosamente"
 * }
 */
router.post(`${BASE_URL}/logout`, AuthController.logout);

module.exports = router;