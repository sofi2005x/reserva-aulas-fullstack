import api from './api';

export const aulasService = {
  // Obtener todas las aulas activas
  obtenerAulas: async () => {
    const response = await api.get('/aulas');
    return response.data;
  },
  
  // Obtener aulas con filtros
  obtenerAulasFiltradas: async (filtros) => {
    const params = new URLSearchParams(filtros).toString();
    const response = await api.get(`/aulas${params ? `?${params}` : ''}`);
    return response.data;
  },

    
  // Obtener una aula por ID
  obtenerAulaPorId: async (id) => {
    const response = await api.get(`/aulas/${id}`);
    return response.data;
  }
};

