/**
 * ================================================================
 * SERVICIO DE ADMINISTRACIÓN
 * ================================================================
 * 
 * Maneja las llamadas a la API para el panel de administración
 * 
 * ================================================================
 */

import api from './api';

const adminService = {
    /**
     * Obtener todas las reservas (con filtros)
     * @param {Object} filters - Filtros opcionales
     * @returns {Promise}
     */
    getAllReservas: async (filters = {}) => {
        const params = new URLSearchParams();
        
        if (filters.estado) params.append('estado', filters.estado);
        if (filters.aulaId) params.append('aulaId', filters.aulaId);
        if (filters.fecha) params.append('fecha', filters.fecha);
        if (filters.search) params.append('search', filters.search);
        if (filters.page) params.append('page', filters.page);
        if (filters.limit) params.append('limit', filters.limit);
        if (filters.sortBy) params.append('sortBy', filters.sortBy);
        if (filters.order) params.append('order', filters.order);
        
        const response = await api.get(`/reservas?${params.toString()}`);
        return response.data;
    },

    /**
     * Obtener reserva por ID
     */
    getReservaById: async (id) => {
        const response = await api.get(`/reservas/${id}`);
        return response.data;
    },

    /**
     * Aprobar reserva
     */
    aprobarReserva: async (id) => {
        const response = await api.patch(`/reservas/${id}/aprobar`);
        return response.data;
    },

    /**
     * Rechazar reserva
     */
    rechazarReserva: async (id) => {
        const response = await api.patch(`/reservas/${id}/rechazar`);
        return response.data;
    },

    /**
     * Cancelar reserva
     */
    cancelarReserva: async (id) => {
        const response = await api.patch(`/reservas/${id}/cancelar`);
        return response.data;
    },

    /**
     * Obtener estadísticas (contar por estado)
     */
    getEstadisticas: async () => {
        try {
            // Obtener todas las reservas para calcular estadísticas
            const response = await api.get('/reservas?limit=1000');
            const reservas = response.data.data || [];
            
            return {
                total: reservas.length,
                pendiente: reservas.filter(r => r.estado === 'pendiente').length,
                aprobada: reservas.filter(r => r.estado === 'aprobada').length,
                rechazada: reservas.filter(r => r.estado === 'rechazada').length,
                cancelada: reservas.filter(r => r.estado === 'cancelada').length
            };
        } catch (error) {
            console.error('Error obteniendo estadísticas:', error);
            return {
                total: 0,
                pendiente: 0,
                aprobada: 0,
                rechazada: 0,
                cancelada: 0
            };
        }
    }
};

export default adminService;