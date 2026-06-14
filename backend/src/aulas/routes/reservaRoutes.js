/**
 * ================================================================
 * RUTAS DE RESERVAS
 * ================================================================
 * 
 * BASE URL: /api/v1/reservas
 * 
 * ENDPOINTS DISPONIBLES:
 * ================================================================
 * 
 * 1. GET    /api/v1/reservas/                     - Listar reservas (con filtros)
 * 2. GET    /api/v1/reservas/:id                  - Obtener reserva por ID
 * 3. POST   /api/v1/reservas/                     - Crear nueva reserva
 * 4. PUT    /api/v1/reservas/:id                  - Actualizar reserva
 * 5. PATCH  /api/v1/reservas/:id/cancelar         - Cancelar reserva
 * 6. PATCH  /api/v1/reservas/:id/aprobar          - Aprobar reserva (solo admin)
 * 7. PATCH  /api/v1/reservas/:id/rechazar         - Rechazar reserva (solo admin)
 * 8. DELETE /api/v1/reservas/:id                  - Eliminar reserva (solo admin)
 * 
 * ================================================================
 */

const express = require('express');
const router = express.Router();

// Importar middleware de autenticación
const AuthMiddleware = require('../../auth/middleware/authMiddleware');

// Importar controlador
const ReservaController = require('../controllers/reservaController');
const { validateNumericId } = require('../../core/middlewares/validateID');
// ================================================================
// DEFINIR BASE_URL
// ================================================================
const BASE_URL = '/api/v1/reservas';

// ================================================================
// RUTAS PROTEGIDAS (requieren autenticación)
// ================================================================

/**
 * GET ${BASE_URL}/
 * ------------------------------------------------------------
 * Listar reservas con filtros
 * 
 * Query params opcionales:
 *   - fecha: filtrar por fecha (YYYY-MM-DD)
 *   - estado: pendiente, aprobada, rechazada, cancelada
 *   - aulaId: ID del aula
 *   - search: búsqueda en motivo/observaciones
 *   - page: número de página
 *   - limit: items por página
 *   - sortBy: campo para ordenar
 *   - order: ASC o DESC
 */
router.get(`${BASE_URL}/`,
    AuthMiddleware.authenticate,
    ReservaController.getAll
);

/**
 * GET ${BASE_URL}/:id
 * ------------------------------------------------------------
 * Obtener reserva por ID
 */
router.get(`${BASE_URL}/:id`,
    AuthMiddleware.authenticate,
    ReservaController.getById,
    validateNumericId('id')
);

/**
 * POST ${BASE_URL}/
 * ------------------------------------------------------------
 * Crear nueva reserva
 * 
 * Body esperado:
 * {
 *   "aulaId": 1,
 *   "fechaInicio": "2026-06-20T09:00:00",
 *   "fechaFin": "2026-06-20T11:00:00",
 *   "cantidadPersonas": 25,
 *   "motivo": "Clase de programación",
 *   "observaciones": "Opcional"
 * }
 */
router.post(`${BASE_URL}/`,
    AuthMiddleware.authenticate,
    ReservaController.create
);

/**
 * PUT ${BASE_URL}/:id
 * ------------------------------------------------------------
 * Actualizar reserva existente
 * 
 * Solo el propietario o admin pueden modificar
 * No se pueden modificar reservas canceladas o rechazadas
 */
router.put(`${BASE_URL}/:id`,
    AuthMiddleware.authenticate,
    ReservaController.update,
    validateNumericId('id')
);

/**
 * PATCH ${BASE_URL}/:id/cancelar
 * ------------------------------------------------------------
 * Cancelar reserva (borrado lógico)
 * 
 * Cambia estado a "cancelada"
 * Puede cancelar: propietario o admin
 * Estados origen permitidos: pendiente o aprobada
 */
router.patch(`${BASE_URL}/:id/cancelar`,
    AuthMiddleware.authenticate,
    ReservaController.cancelar,
    validateNumericId('id')
);

/**
 * PATCH ${BASE_URL}/:id/aprobar
 * ------------------------------------------------------------
 * Aprobar reserva
 * 
 * Solo administradores
 * Estado origen requerido: pendiente
 */
router.patch(`${BASE_URL}/:id/aprobar`,
    AuthMiddleware.authenticate,
    AuthMiddleware.authorize('admin'),
    validateNumericId('id'),
    ReservaController.aprobar,
);

/**
 * PATCH ${BASE_URL}/:id/rechazar
 * ------------------------------------------------------------
 * Rechazar reserva
 * 
 * Solo administradores
 * Estado origen requerido: pendiente
 */
router.patch(`${BASE_URL}/:id/rechazar`,
    AuthMiddleware.authenticate,
    AuthMiddleware.authorize('admin'),
    ReservaController.rechazar,
    validateNumericId('id')
);

/**
 * DELETE ${BASE_URL}/:id
 * ------------------------------------------------------------
 * Eliminar reserva permanentemente
 * 
 * Solo administradores
 * Eliminación física (no recuperable)
 */
/* router.delete(`${BASE_URL}/:id`,
    AuthMiddleware.authenticate,
    AuthMiddleware.authorize('admin'),
    ReservaController.delete
); */

module.exports = router;