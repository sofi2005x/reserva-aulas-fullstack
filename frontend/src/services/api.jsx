/**
 * ================================================================
 * CONFIGURACIÓN DE AXIOS (CLIENTE HTTP)
 * ================================================================
 * 
 * Este archivo configura la instancia principal de axios que
 * se usará en TODA la aplicación para comunicarse con el backend.
 * 
 * Ventajas de tenerlo centralizado:
 * - BaseURL única (si cambia, se modifica solo acá)
 * - Headers comunes para todas las requests
 * - Interceptores para manejar tokens y errores automáticamente
 */

import axios from 'axios';

// ================================================================
// 1. CREAR INSTANCIA DE AXIOS CON CONFIGURACIÓN BASE
// ================================================================
// 
// baseURL: La URL base de TODAS las llamadas a nuestra API
// timeout: Tiempo máximo de espera (10 segundos)
// headers: Headers que se envía en TODAS las requests
// 
// Cuando usamos api.get('/reservas'), axios hace:
// 'http://localhost:3000/api/v1' + '/reservas' = 'http://localhost:3000/api/v1/reservas'

const api = axios.create({
  baseURL: 'http://localhost:3000/api/v1',  // URL base del backend
  timeout: 10000,                           // 10 segundos máximo de espera
  headers: {
    'Content-Type': 'application/json',     // Todas las requests envían JSON
  },
});

// ================================================================
// 2. INTERCEPTOR DE REQUEST (ANTES DE ENVIAR LA REQUEST)
// ================================================================
// 
// Este interceptor se ejecuta ANTES de que cada request salga del navegador.
// Su función: agregar automáticamente el token JWT al header Authorization.
// 
// ¿Por qué es útil?
// - No tenemos que escribir 'Authorization: Bearer ...' en cada llamada
// - Si el usuario está logueado, todas las requests tienen el token
// - Si no hay token, la request sigue su curso (dará 401 en el backend)
api.interceptors.request.use(
  // Función que se ejecuta ANTES de enviar la request (éxito)
  (config) => {
    // Paso 1: Obtener token del localStorage
    const token = localStorage.getItem('accessToken');
    
    // Paso 2: Si existe token, agregarlo al header Authorization
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Paso 3: Devolver la config modificada (o sin modificar si no hay token)
    return config;
  },
  
  // Función que se ejecuta si hay ERROR antes de la request (raro)
  (error) => {
    return Promise.reject(error);
  }
);

// ================================================================
// 3. INTERCEPTOR DE RESPONSE (DESPUÉS DE RECIBIR LA RESPUESTA)
// ================================================================
// 
// Este interceptor se ejecuta DESPUÉS de recibir la respuesta del backend.
// Su función principal: manejar errores de autenticación (401) y
// refrescar el token automáticamente cuando expira.
// 
// ¿Por qué es útil?
// - Si el token expiró (401), intenta renovarlo automáticamente
// - El usuario no pierde su sesión ni tiene que volver a loguearse
// - Solo si falla la renovación, redirige al login
api.interceptors.response.use(
  // Función para respuestas exitosas (status 200-299)
  // Simplemente devuelve la respuesta tal cual
  (response) => response,
  
  // Función para manejar errores (status 400, 401, 403, 404, 500)
  async (error) => {
    // Paso 1: Guardar la request original que falló
    // Necesitamos reintentarla después de refrescar el token
    const originalRequest = error.config;
    
    // Paso 2: Verificar si es error 401 (No autorizado / Token expirado)
    // Y además, asegurar que NO estamos ya en medio de un reintento
    // (evita bucles infinitos)
    if (error.response?.status === 401 && !originalRequest._retry) {
      
      // Marcar que ya intentamos refrescar para esta request
      originalRequest._retry = true;
      
      try {
        // Paso 3: Obtener el refreshToken guardado en localStorage
        const refreshToken = localStorage.getItem('refreshToken');
        
        // Paso 4: Llamar al endpoint de refresh para obtener un nuevo accessToken
        // NOTA: Usamos axios directamente, NO api (para evitar loop con interceptores)
        const response = await axios.post('http://localhost:3000/api/v1/auth/refresh', { refreshToken });
        
        // Paso 5: Si el refresh fue exitoso
        if (response.data.success && response.data.data) {
          const { accessToken } = response.data.data;
          
          // Paso 6: Guardar el nuevo accessToken en localStorage
          localStorage.setItem('accessToken', accessToken);
          
          // Paso 7: Actualizar el header de la request original con el nuevo token
          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
          
          // Paso 8: Reintentar la request original que había fallado
          // Ahora con el nuevo token, debería funcionar
          return api(originalRequest);
        }
      } catch (refreshError) {
        // Paso 9: Si el refresh falló (refreshToken expirado o inválido)
        // Limpiar toda la sesión del usuario
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
        
        // Paso 10: Redirigir manualmente a la página de login
        // window.location.href es una redirección completa (recarga la página)
        window.location.href = '/login';
        
        // Paso 11: Rechazar la promesa con el error
        return Promise.reject(refreshError);
      }
    }
    
    // Paso 12: Si no es error 401 (es 400, 403, 404, 500, etc.)
    // Simplemente rechazar la promesa con el error original
    return Promise.reject(error);
  }
);

// ================================================================
// 4. EXPORTAR LA INSTANCIA CONFIGURADA
// ================================================================
// 
// Exportamos la instancia de axios YA CONFIGURADA para que
// todos los servicios (authService, reservasService, etc.) la usen.
// 
// Uso en otros archivos:
//   import api from './services/api';
//   const response = await api.get('/reservas');
//   const response = await api.post('/auth/login', data);
// 
// ================================================================

export default api;