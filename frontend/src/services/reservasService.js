import api from './api';

export const reservasService = {
  // Crear una nueva reserva
  crearReserva: async (datosReserva) => {
    const response = await api.post('/reservas', datosReserva);
    return response.data;
  },
  
  // Obtener todas las reservas
  obtenerReservas: async () => {
    const response = await api.get('/reservas');
    return response.data;
  },
  
  // Obtener una reserva por ID
  obtenerReservaPorId: async (id) => {
    const response = await api.get(`/reservas/${id}`);
    return response.data;
  }
};
