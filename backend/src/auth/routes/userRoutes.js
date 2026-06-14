/**
 * ================================================================
 * RUTAS DE USUARIOS
 * ================================================================
 * 
 * BASE URL: /api/v1/usuarios
 * 
 * ENDPOINTS DISPONIBLES:
 * ================================================================
 * 
 * 1. GET    /api/v1/usuarios        - Listar todos los usuarios (admin)
 * 2. GET    /api/v1/usuarios/:id    - Obtener usuario por ID (admin)
 * 3. PUT    /api/v1/usuarios/:id    - Actualizar usuario (admin)
 * 4. PATCH  /api/v1/usuarios/:id/toggle-active - Cambiar estado local (admin)
 * 5. DELETE /api/v1/usuarios/:id    - Eliminar usuario (admin)
 * 
 * ================================================================
 */

const express = require('express');
const router = express.Router();

// Importar middleware de autenticación
const AuthMiddleware = require('../middleware/authMiddleware');

// Importar controlador
const UserController = require('../controllers/userController');

// ================================================================
// DEFINIR BASE_URL
// ================================================================
const BASE_URL = '/api/v1/usuarios';

// ================================================================
// TODAS LAS RUTAS REQUIEREN AUTENTICACIÓN Y ROL ADMIN
// ================================================================

/**
 * GET ${BASE_URL}/
 * ------------------------------------------------------------
 * Listar todos los usuarios
 */
router.get(`${BASE_URL}/`, 
    AuthMiddleware.authenticate,
    AuthMiddleware.authorize('admin'),
    UserController.getAllUsers
);

/**
 * GET ${BASE_URL}/:id
 * ------------------------------------------------------------
 * Obtener usuario por ID
 */
router.get(`${BASE_URL}/:id`, 
    AuthMiddleware.authenticate,
    AuthMiddleware.authorize('admin'),
    UserController.getUserById
);

/**
 * PUT ${BASE_URL}/:id
 * ------------------------------------------------------------
 * Actualizar usuario
 */
router.put(`${BASE_URL}/:id`, 
    AuthMiddleware.authenticate,
    AuthMiddleware.authorize('admin'),
    UserController.updateUser
);

/**
 * PATCH ${BASE_URL}/:id/toggle-active
 * ------------------------------------------------------------
 * Cambiar estado local del usuario
 */
router.patch(`${BASE_URL}/:id/toggle-active`, 
    AuthMiddleware.authenticate,
    AuthMiddleware.authorize('admin'),
    UserController.toggleLocalActive
);

/**
 * DELETE ${BASE_URL}/:id
 * ------------------------------------------------------------
 * Eliminar usuario
 */
router.delete(`${BASE_URL}/:id`, 
    AuthMiddleware.authenticate,
    AuthMiddleware.authorize('admin'),
    UserController.deleteUser
);

module.exports = router;