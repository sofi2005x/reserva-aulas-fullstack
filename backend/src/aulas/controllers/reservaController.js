const ReservaService = require("../services/reservaService");

class ReservaController {
    
    /**
     * CREAR UNA RESERVA
     * POST /api/v1/reservas
     */
    static async create(req, res, next) {
        try {
            // El usuarioId viene del middleware de autenticación
            const usuarioId = req.user?.id;
            
            // Combinar datos del body con el usuario autenticado
            const reservaData = {
                ...req.body,
                usuarioId: usuarioId
            };
            
            const result = await ReservaService.create(reservaData);
            res.status(201).json(result);
        } catch (error) {
            next(error);
        }
    }

    /**
     * OBTENER TODAS LAS RESERVAS
     * GET /api/v1/reservas
     * 
     * Filtros opcionales por query params:
     * - fecha: filtrar por fecha (YYYY-MM-DD)
     * - estado: pendiente, aprobada, rechazada, cancelada
     * - aulaId: ID del aula
     * - search: búsqueda en observaciones
     */
    static async getAll(req, res, next) {
        try {
            const filters = {
                fecha: req.query.fecha,
                estado: req.query.estado,
                aulaId: req.query.aulaId,
                search: req.query.search,
                page: req.query.page,
                limit: req.query.limit,
                sortBy: req.query.sortBy,
                order: req.query.order
            };
            
            const result = await ReservaService.getAll(filters);
            res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    }

    /**
     * OBTENER RESERVA POR ID
     * GET /api/v1/reservas/:id
     */
    static async getById(req, res, next) {
        try {
            const result = await ReservaService.getById(req.params.id);
            res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    }

    /**
     * ACTUALIZAR RESERVA
     * PUT /api/v1/reservas/:id
     * 
     * Solo el usuario propietario o admin pueden editar
     */
    static async update(req, res, next) {
        try {
            const usuarioId = req.user.id;
            const userRole = req.user.roles?.includes('admin') ? 'admin' : 'usuario';
            
            const result = await ReservaService.update(
                req.params.id, 
                req.body,
                usuarioId,
                userRole
            );
            res.status(result.success ? 200 : 404).json(result);
        } catch (error) {
            next(error);
        }
    }

    /**
     * ELIMINAR RESERVA (borrado físico)
     * DELETE /api/v1/reservas/:id
     * 
     * Solo admin puede eliminar permanentemente
     */
    static async delete(req, res, next) {
        try {
            const result = await ReservaService.delete(req.params.id);
            res.status(result.success ? 200 : 404).json(result);
        } catch (error) {
            next(error);
        }   
    }

    /**
     * CANCELAR RESERVA (borrado lógico)
     * PATCH /api/v1/reservas/:id/cancelar
     * 
     * Usuario propietario o admin pueden cancelar
     */
    static async cancelar(req, res, next) {
        try {
            const usuarioId = req.user.id;
            const usuarioRoles = req.user.roles;
            
            const result = await ReservaService.cancelar(
                req.params.id,
                usuarioId,
                usuarioRoles
            );
            res.status(result.success ? 200 : 400).json(result);

        } catch (error) {
            next(error);
        }
    }

    /**
     * APROBAR RESERVA
     * PATCH /api/v1/reservas/:id/aprobar
     * 
     * Solo admin puede aprobar
     */
    static async aprobar(req, res, next) {
        try {
            const usuarioId = req.user.id;
            
            const result = await ReservaService.aprobar(
                req.params.id,
                usuarioId
            );
            res.status(result.success ? 200 : 400).json(result);
        } catch (error) {
            next(error);
        }
    }

    /**
     * RECHAZAR RESERVA
     * PATCH /api/v1/reservas/:id/rechazar
     * 
     * Solo admin puede rechazar
     */
    static async rechazar(req, res, next) {
        try {
            const usuarioId = req.user.id;
            
            const result = await ReservaService.rechazar(
                req.params.id,
                usuarioId
            );
            res.status(result.success ? 200 : 400).json(result);
        } catch (error) {
            next(error);
        }
    }
}

module.exports = ReservaController;