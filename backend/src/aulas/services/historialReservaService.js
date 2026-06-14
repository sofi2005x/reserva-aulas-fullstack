const HistorialReserva = require('../models/HistorialReserva');
const AppError = require('../../core/utils/AppError');

class HistorialReservaService {
    static async getAll() {
        try {
        const historiales = await HistorialReserva.findAll({
            order: [['fechaHora', 'DESC']]
        });
        return historiales;
        } catch (error) {
        throw new AppError(`Error al obtener los registros: ${error.message}`, 500);
        }
    }

    static async getById(id) {
        try {
            const historial = await HistorialReserva.findByPk(id);
            if (!historial) {
                throw new AppError('Registro de historial no encontrado', 404);
            }
            return historial;
        } catch (error) {
            if (error instanceof AppError) throw error;
            throw new AppError(`Error al obtener el registro: ${error.message}`, 500);
        }
    }

    static async create(data) {

        const historial = await HistorialReserva.create(data);
        return historial;
    }

    static async update(id, data) {
        try {
        const historial = await HistorialReserva.findByPk(id);
        if (!historial) {
            throw new AppError('Registro de historial no encontrado', 404);
        }
        await historial.update(data);
        return historial;
        } catch (error) {
        if (error instanceof AppError) throw error;
        throw new AppError(`Error al actualizar el registro: ${error.message}`, 500);
        }
    }

    static async delete(id) {
        try {
        const historial = await HistorialReserva.findByPk(id);
        if (!historial) {
            throw new AppError('Registro de historial no encontrado', 404);
        }
        await historial.destroy();
        return true;
        } catch (error) {
        if (error instanceof AppError) throw error;
        throw new AppError(`Error al eliminar el registro: ${error.message}`, 500);
        }
    }


    /**
     * ================================================================
     * CREAR REGISTRO DE HISTORIAL POR CAMBIO DE ESTADO
     * ================================================================
     * 
     * @param {Object} params - Parámetros del historial
     * @param {number|string} params.reservaId - ID de la reserva afectada
     * @param {string} params.usuarioId - ID del usuario que realizó la acción
     * @param {string} params.accion - Tipo de acción (creacion, edicion, aprobacion, rechazo, cancelacion)
     * @param {string|null} params.valorAnterior - Estado anterior (opcional)
     * @param {string} params.valorNuevo - Estado nuevo
     * @param {Object} params.datosExtra - Datos adicionales para enriquecer el registro (opcional)
     * 
     * @returns {Promise<Object>} - Registro de historial creado
     * 
     * ================================================================
     */
    static async createFromChangeState(params) {
        const { reservaId, usuarioId, accion, valorAnterior, valorNuevo, datosExtra = null } = params;
        
        // Validar campos requeridos
        if (!reservaId || !usuarioId || !accion || !valorNuevo) {
            throw new AppError('Faltan campos requeridos para crear historial', 400);
        }
        
        // Construir el registro de historial
        const historialData = {
            reservaId,
            usuarioId,
            accion,
            valorAnterior: valorAnterior || null,
            valorNuevo,
            datosExtra
        };
        
        const historial = await HistorialReserva.create(historialData);
        
        return historial;
    }
    
    /**
     * ================================================================
     * REGISTRAR APROBACIÓN DE RESERVA
     * ================================================================
     * 
     * @param {number|string} reservaId - ID de la reserva
     * @param {string} usuarioId - ID del admin que aprueba
     * @param {string} estadoAnterior - Estado antes de aprobar (pendiente)
     * 
     * @returns {Promise<Object>} - Registro de historial
     */
    static async registrarAprobacion(reservaId, usuarioId, estadoAnterior) {
        return await this.createFromChangeState({
            reservaId,
            usuarioId,
            accion: 'aprobacion',
            valorAnterior: estadoAnterior,
            valorNuevo: 'aprobada',
            datosExtra: { aprobadoPor: usuarioId, fechaAprobacion: new Date() }
        });
    }
    
    /**
     * ================================================================
     * REGISTRAR RECHAZO DE RESERVA
     * ================================================================
     * 
     * @param {number|string} reservaId - ID de la reserva
     * @param {string} usuarioId - ID del admin que rechaza
     * @param {string} estadoAnterior - Estado antes de rechazar (pendiente)
     * @param {string} motivo - Motivo del rechazo (opcional)
     * 
     * @returns {Promise<Object>} - Registro de historial
     */
    static async registrarRechazo(reservaId, usuarioId, estadoAnterior, motivo = null) {
        const datosExtra = { rechazadoPor: usuarioId, fechaRechazo: new Date() };
        if (motivo) datosExtra.motivo = motivo;
        
        return await this.createFromChangeState({
            reservaId,
            usuarioId,
            accion: 'rechazo',
            valorAnterior: estadoAnterior,
            valorNuevo: 'rechazada',
            datosExtra
        });
    }
    
    /**
     * ================================================================
     * REGISTRAR CANCELACIÓN DE RESERVA
     * ================================================================
     * 
     * @param {number|string} reservaId - ID de la reserva
     * @param {string} usuarioId - ID del usuario que cancela (propietario o admin)
     * @param {string} estadoAnterior - Estado antes de cancelar (pendiente o aprobada)
     * 
     * @returns {Promise<Object>} - Registro de historial
     */
    static async registrarCancelacion(reservaId, usuarioId, estadoAnterior) {
        return await this.createFromChangeState({
            reservaId,
            usuarioId,
            accion: 'cancelacion',
            valorAnterior: estadoAnterior,
            valorNuevo: 'cancelada',
            datosExtra: { canceladoPor: usuarioId, fechaCancelacion: new Date() }
        });
    }
    
    /**
     * ================================================================
     * REGISTRAR CREACIÓN DE RESERVA
     * ================================================================
     * 
     * @param {number|string} reservaId - ID de la reserva creada
     * @param {string} usuarioId - ID del usuario que crea
     * 
     * @returns {Promise<Object>} - Registro de historial
     */
    static async registrarCreacion(reservaId, usuarioId) {
        return await this.createFromChangeState({
            reservaId,
            usuarioId,
            accion: 'creacion',
            valorAnterior: null,
            valorNuevo: 'pendiente',
            datosExtra: { fechaCreacion: new Date() }
        });
    }
    
    /**
     * ================================================================
     * REGISTRAR EDICIÓN DE RESERVA
     * ================================================================
     * 
     * @param {number|string} reservaId - ID de la reserva editada
     * @param {string} usuarioId - ID del usuario que edita
     * @param {Object} cambios - Objeto con los cambios realizados
     * 
     * @returns {Promise<Object>} - Registro de historial
     */
    static async registrarEdicion(reservaId, usuarioId, cambios) {
        return await this.createFromChangeState({
            reservaId,
            usuarioId,
            accion: 'edicion',
            valorAnterior: null,
            valorNuevo: 'pendiente',
            datosExtra: { cambios, fechaEdicion: new Date() }
        });
    }




    static async obtenerTodoElHistorialPorReservaId(reservaId) {
        try {
            if (!reservaId) {
                throw new AppError('El ID de la reserva es requerido', 400);
            }
            const historiales = await HistorialReserva.findAll({
                where: { reservaId },
                order: [['fechaHora', 'DESC']]
            });
            return historiales;
        } catch (error) {
            throw new AppError(`Error al obtener el historial de la reserva: ${error.message}`, 500);
        }


    }
}

module.exports = HistorialReservaService;