/**
 * ================================================================
 * SERVICIO DE AUTENTICACIÓN
 * ================================================================
 * 
 * Este servicio maneja TODAS las llamadas HTTP relacionadas con autenticación:
 * - Login
 * - Registro
 * - Logout
 * - Refresh token
 * - Gestión de localStorage
 * 
 * NOTA: No guarda estado global, solo se comunica con la API
 *       y maneja el almacenamiento local (localStorage)
 */

// Importamos la instancia configurada de axios 
import api from './api';
// NOTA: No necesitamos AUTH_URL porque api ya tiene baseURL
// api baseURL = 'http://localhost:3000/api/v1'
// entonces api.post('/auth/login') = 'http://localhost:3000/api/v1/auth/login'


const authService = {
    /**
     * INICIAR SESIÓN (LOGIN)
     * 
     * @param {string} email - Correo electrónico del usuario
     * @param {string} password - Contraseña del usuario
     * @returns {Promise<Object>} - { success, user, accessToken, refreshToken }
     */
    login: async (email, password) => {
        // PASO 1: Llamar a la API usando la instancia api (no axios directo)
        // api ya tiene baseURL, solo agregamos la ruta específica '/auth/login'
        const response = await api.post('/auth/login', { email: email, password: password });
        
        // PASO 2: Verificar si la respuesta fue exitosa
        if (response.data.success && response.data.data) {
            const { accessToken, refreshToken, user } = response.data.data;
            
            // PASO 3: Guardar en localStorage (para persistencia entre refrescos de página)
            localStorage.setItem('accessToken', accessToken);
            localStorage.setItem('refreshToken', refreshToken);
            localStorage.setItem('user', JSON.stringify(user));
            
            // PASO 4: Configurar header de la instancia api para TODAS las futuras requests
            // Así no tenemos que agregar el token manualmente en cada llamada
            api.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
            
            // PASO 5: Devolver datos al componente
            return { success: true, user, accessToken, refreshToken };
        }
        
        // Si algo salió mal, devolver error
        return { success: false, message: 'Error en la respuesta del servidor' };
    },

    /**
     * REGISTRAR NUEVO USUARIO
     * 
     * @param {Object} userData - Datos del usuario (email, password, firstName, lastName, rol)
     * @returns {Promise<Object>} - Respuesta de la API
     */
    register: async (userData) => {
        // Usamos la instancia api para la llamada
        const response = await api.post('/auth/register', userData);
        return response.data;
    },

    /**
     * REFRESCAR TOKEN (cuando el accessToken expira)
     * 
     * @returns {Promise<string|null>} - Nuevo accessToken o null si falla
     */
    refreshToken: async () => {
        // Paso 1: Obtener refreshToken guardado
        const refreshToken = localStorage.getItem('refreshToken');
        
        // Si no hay refreshToken, no se puede refrescar
        if (!refreshToken) return null;
        
        // Paso 2: Llamar a la API para obtener nuevo accessToken
        const response = await api.post('/auth/refresh', { refreshToken });
        
        // Paso 3: Si fue exitoso, guardar el nuevo token
        if (response.data.success && response.data.data) {
            const { accessToken } = response.data.data;
            
            // Actualizar localStorage
            localStorage.setItem('accessToken', accessToken);
            
            // Actualizar header de la instancia api
            api.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
            
            return accessToken;
        }
        
        return null;
    },

    /**
     * CERRAR SESIÓN (LOGOUT)
     * 
     * @returns {Promise<Object>} - { success: true }
     */
    logout: async () => {
        // Paso 1: Obtener refreshToken para invalidarlo en el servidor
        const refreshToken = localStorage.getItem('refreshToken');
        
        // Paso 2: Si hay token, notificar al servidor que cerramos sesión
        if (refreshToken) {
            try {
                // Usamos api (con el token aún válido) para hacer logout
                await api.post('/auth/logout', { refreshToken });
            } catch (error) {
                // Si falla, igual continuamos con la limpieza local
                console.error('Error en logout:', error);
            }
        }
        
        // Paso 3: Limpiar todo del localStorage
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
        
        // Paso 4: Limpiar el header de Authorization de la instancia api
        delete api.defaults.headers.common['Authorization'];
        
        // Paso 5: Devolver confirmación
        return { success: true };
    },

    /**
     * OBTENER USUARIO ACTUAL
     * 
     * @returns {Object|null} - Datos del usuario o null si no hay sesión
     * 
     * NOTA: Lee del localStorage, no de la API
     */
    getCurrentUser: () => {
        const userStr = localStorage.getItem('user');
        
        // Si hay usuario guardado, parsearlo de JSON a objeto
        if (userStr) {
            return JSON.parse(userStr);
        }
        
        // Si no hay, retornar null
        return null;
    },

    /**
     * OBTENER TOKEN ACTUAL
     * 
     * @returns {string|null} - AccessToken o null
     */
    getToken: () => {
        return localStorage.getItem('accessToken');
    },

    /**
     * VERIFICAR SI ESTÁ AUTENTICADO
     * 
     * @returns {boolean} - true si hay token guardado
     * 
     * NOTA: No verifica si el token es válido, solo si existe
     */
    isAuthenticated: () => {
        return !!localStorage.getItem('accessToken');
    },
};

export default authService;