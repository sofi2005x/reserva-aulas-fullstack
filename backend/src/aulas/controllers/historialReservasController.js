const HistorialReservaService = require('../services/historialReservaService');

class HistorialReservaController {
    
    /**
     * OBTENER TODOS LOS REGISTROS DE HISTORIAL
     * 
     * GET /api/v1/historial-reservas
     * 
     * @param {Object} req - Request de Express
     * @param {Object} res - Response de Express
     * @param {Function} next - Next middleware
     */
    static async getAll(req, res, next) {
        try {
            const historiales = await HistorialReservaService.getAll();
            
            res.status(200).json({
                success: true,
                data: historiales,
                cantidad: historiales.length
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * OBTENER REGISTRO DE HISTORIAL POR ID
     * 
     * GET /api/v1/historial-reservas/:id
     * 
     * @param {Object} req - Request de Express
     * @param {Object} res - Response de Express
     * @param {Function} next - Next middleware
     */
    static async getById(req, res, next) {
        try {
            const { id } = req.params;
            const historial = await HistorialReservaService.getById(id);
            
            res.status(200).json({
                success: true,
                data: historial
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * CREAR REGISTRO DE HISTORIAL
     * 
     * POST /api/v1/historial-reservas
     * 
     * @param {Object} req - Request de Express
     * @param {Object} res - Response de Express
     * @param {Function} next - Next middleware
     */
    static async create(req, res, next) {
        try {
            // PASO 1: Extraer usuario autenticado del middleware
            const usuarioId = req.user?.id;  // Viene del AuthMiddleware.authenticate
            
            // PASO 2: Construir el objeto con el usuarioId correcto
            const historialData = {
                reservaId: req.body.reservaId,
                accion: req.body.accion,
                valorAnterior: req.body.valorAnterior || null,
                valorNuevo: req.body.valorNuevo || null,
                usuarioId: usuarioId  
            };

            // Validar campos requeridos
            if (!historialData.reservaId || !historialData.accion) {
                return res.status(400).json({
                    success: false,
                    message: 'Faltan campos requeridos: reservaId y accion son obligatorios'
                });
            }
            
            // PASO 3: Crear el registro
            const historial = await HistorialReservaService.create(historialData);
            
            res.status(201).json({
                success: true,
                message: 'Historial Reserva creado correctamente',
                data: historial
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * ACTUALIZAR REGISTRO DE HISTORIAL
     * 
     * PUT /api/v1/historial-reservas/:id
     * 
     * @param {Object} req - Request de Express
     * @param {Object} res - Response de Express
     * @param {Function} next - Next middleware
     */
    static async update(req, res, next) {
        try {
            const { id } = req.params;
            const historial = await HistorialReservaService.update(id, req.body);
             
            res.status(200).json({
                success: true,
                message: 'Historial Reserva actualizado correctamente',
                data: historial
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * ELIMINAR REGISTRO DE HISTORIAL
     * 
     * DELETE /api/v1/historial-reservas/:id
     * 
     * @param {Object} req - Request de Express
     * @param {Object} res - Response de Express
     * @param {Function} next - Next middleware
     */
    static async delete(req, res, next) {
        try {
            const { id } = req.params;
            await HistorialReservaService.delete(id);
            
            res.status(200).json({
                success: true,
                message: 'Historial Reserva eliminado correctamente'
            });
        } catch (error) {
            next(error);
        }
    }

    
    static async obtenerTodoElHistorialPorReservaId(req, res, next) {
        try {
            const { reservaId } = req.params;
            const historiales = await HistorialReservaService.obtenerTodoElHistorialPorReservaId(reservaId);

            res.status(200).json({
                success: true,
                data: historiales,
                cantidad: historiales.length
            });

}   catch (error) {            
            next(error);
        }
    }
}

module.exports = HistorialReservaController;