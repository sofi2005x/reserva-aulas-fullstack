/**
 * ================================================================
 * RUTAS DE PRUEBA PARA AUTENTICACIÓN
 * ================================================================
 * 
 * BASE URL: /api/v1/auth
 * 
 * ENDPOINTS DISPONIBLES:
 * ================================================================
 * 
 * 1. GET  ${BASE_URL}/publico       - Ruta pública (sin autenticación)
 * 2. GET  ${BASE_URL}/autenticado   - Ruta protegida (cualquier usuario logueado)
 * 3. GET  ${BASE_URL}/usuario       - Ruta para rol 'usuario'
 * 4. GET  ${BASE_URL}/admin         - Ruta para rol 'admin'
 * 5. GET  ${BASE_URL}/multi-rol     - Ruta para roles ['usuario', 'admin']
 * 6. GET  ${BASE_URL}/perfil        - Ruta que devuelve el perfil del usuario
 * 7. GET  ${BASE_URL}/info          - Información del sistema
 * 
 * ================================================================
 */

const express = require('express');
const router = express.Router();

// Importar middleware de autenticación
const AuthMiddleware = require('../middleware/authMiddleware');

// ================================================================
// DEFINIR BASE_URL
// ================================================================
const BASE_URL = '/api/v1/auth';

// ================================================================
// RUTAS PÚBLICAS (sin autenticación)
// ================================================================

/**
 * GET ${BASE_URL}/publico
 * ------------------------------------------------------------
 * Ruta pública - Cualquier persona puede acceder
 * No requiere token
 */
router.get(`${BASE_URL}/publico`, (req, res) => {
    res.json({
        success: true,
        message: '¡Hola público! Esta ruta es accesible para todos sin autenticación',
        timestamp: new Date().toISOString()
    });
});

/**
 * GET ${BASE_URL}/info
 * ------------------------------------------------------------
 * Ruta pública - Información del sistema de autenticación
 * No requiere token
 */
router.get(`${BASE_URL}/info`, (req, res) => {
    res.json({
        success: true,
        message: 'Sistema de autenticación con Keycloak',
        endpoints: {
            publicos: [
                `GET ${BASE_URL}/publico`,
                `GET ${BASE_URL}/info`
            ],
            protegidos: [
                `GET ${BASE_URL}/autenticado  - Cualquier usuario logueado`,
                `GET ${BASE_URL}/usuario      - Requiere rol usuario`,
                `GET ${BASE_URL}/admin        - Requiere rol admin`,
                `GET ${BASE_URL}/multi-rol    - Requiere usuario o admin`,
                `GET ${BASE_URL}/perfil       - Perfil del usuario`
            ]
        },
        auth_required: 'Bearer token en header Authorization',
        base_url: BASE_URL
    });
});

// ================================================================
// RUTAS PROTEGIDAS (requieren autenticación)
// ================================================================

/**
 * GET ${BASE_URL}/autenticado
 * ------------------------------------------------------------
 * Ruta protegida - Cualquier usuario autenticado puede acceder
 * Requiere: Token válido (cualquier rol)
 */
router.get(`${BASE_URL}/autenticado`, 
    AuthMiddleware.authenticate,
    (req, res) => {
        res.json({
            success: true,
            message: `¡Hola autenticado ${req.user.username}! Tienes acceso porque estás logueado`,
            user: {
                id: req.user.id,
                username: req.user.username,
                email: req.user.email
            }
        });
    }
);

/**
 * GET ${BASE_URL}/usuario
 * ------------------------------------------------------------
 * Ruta protegida - Solo usuarios con rol 'usuario' o 'admin'
 * Requiere: Token con rol 'usuario' o 'admin'
 */
router.get(`${BASE_URL}/usuario`, 
    AuthMiddleware.authenticate,
    AuthMiddleware.authorize('usuario'),
    (req, res) => {
        res.json({
            success: true,
            message: `¡Hola usuario ${req.user.username}! Esta ruta es solo para usuarios (y admins también)`,
            user: req.user
        });
    }
);

/**
 * GET ${BASE_URL}/admin
 * ------------------------------------------------------------
 * Ruta protegida - Solo usuarios con rol 'admin'
 * Requiere: Token con rol 'admin'
 */
router.get(`${BASE_URL}/admin`, 
    AuthMiddleware.authenticate,
    AuthMiddleware.authorize('admin'),
    (req, res) => {
        res.json({
            success: true,
            message: `¡Hola administrador ${req.user.username}! Bienvenido al panel de admin`,
            user: req.user,
            adminOnly: true,
            actions: ['crear_usuario', 'eliminar_usuario', 'ver_reportes']
        });
    }
);

/**
 * GET ${BASE_URL}/multi-rol
 * ------------------------------------------------------------
 * Ruta protegida - Permite múltiples roles
 * Requiere: Token con rol 'usuario' O 'admin'
 */
router.get(`${BASE_URL}/multi-rol`, 
    AuthMiddleware.authenticate,
    AuthMiddleware.authorize(['usuario', 'admin']),
    (req, res) => {
        res.json({
            success: true,
            message: `¡Hola ${req.user.username}! Esta ruta es accesible para usuarios y administradores`,
            user: {
                id: req.user.id,
                username: req.user.username,
                roles: req.user.roles
            },
            allowedRoles: ['usuario', 'admin']
        });
    }
);

/**
 * GET ${BASE_URL}/perfil
 * ------------------------------------------------------------
 * Ruta protegida - Devuelve el perfil completo del usuario autenticado
 * Requiere: Token válido
 */
router.get(`${BASE_URL}/perfil`, 
    AuthMiddleware.authenticate,
    (req, res) => {
        res.json({
            success: true,
            message: 'Perfil del usuario autenticado',
            user: {
                id: req.user.id,
                username: req.user.username,
                email: req.user.email,
                name: req.user.name,
                givenName: req.user.givenName,
                familyName: req.user.familyName,
                emailVerified: req.user.emailVerified,
                roles: req.user.roles
            }
        });
    }
);

// ================================================================
// EXPORTAR EL ROUTER
// ================================================================
module.exports = router;