// src/services/historialReservasService.js
import api from './api'

class HistorialReservasService {
  /**
   * Obtener todo el historial de una reserva específica
   * GET /historial-reservas/reserva/:reservaId
   */
  static async obtenerHistorialPorReservaId(reservaId) {
    try {
      const response = await api.get(`/historial-reservas/reserva/${reservaId}`)
      return response.data
    } catch (error) {
      console.error('Error al obtener historial por reservaId:', error)
      throw error
    }
  }

  /**
   * Obtener todos los historiales (solo admin)
   * GET /historial-reservas
   */
  static async obtenerTodos() {
    try {
      const response = await api.get('/historial-reservas')
      return response.data
    } catch (error) {
      console.error('Error al obtener todos los historiales:', error)
      throw error
    }
  }

  /**
   * Obtener historial por ID
   * GET /historial-reservas/:id
   */
  static async obtenerPorId(id) {
    try {
      const response = await api.get(`/historial-reservas/${id}`)
      return response.data
    } catch (error) {
      console.error('Error al obtener historial por ID:', error)
      throw error
    }
  }
}

export default HistorialReservasService