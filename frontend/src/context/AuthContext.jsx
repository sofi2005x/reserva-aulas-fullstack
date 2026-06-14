/**
 * ¿QUÉ ES ESTE ARCHIVO?
 * 
 * Este archivo crea un contexto global de React que permite que
 * TODOS los componentes de la aplicación accedan al estado de
 * autenticación (usuario logueado, token, etc.) sin tener que
 * pasar props manualmente por toda la jerarquía de componentes.
 * 
 * ¿PARA QUÉ SIRVE?
 * 
 * 1. Guardar el usuario logueado en un lugar accesible globalmente
 * 2. Proveer funciones como login, logout, isAdmin a toda la app
 * 3. Mantener la sesión del usuario incluso después de recargar la página
 * 4. Proteger rutas (solo usuarios logueados pueden ver ciertas páginas)
 */

// Importaciones necesarias
import React, { createContext, useState, useContext, useEffect } from 'react';
import authService from '../services/authService';  // Servicio que maneja localStorage y llamadas HTTP
import api from '../services/api';                  // Instancia de axios configurada

// 1. CREAR EL CONTEXTO
// 
// createContext() crea un objeto que tiene dos componentes:
// - Provider: Provee los valores a los componentes hijos
// - Consumer: Consume los valores (pero usamos useContext en su lugar)
// 
// El valor inicial es null porque el Provider va a setear el valor real
const AuthContext = createContext();

// 2. HOOK PERSONALIZADO PARA USAR EL CONTEXTO
// 
// useAuth es un wrapper alrededor de useContext(AuthContext)
// 
// Beneficios:
// - Más fácil de recordar (useAuth en lugar de useContext(AuthContext))
// - Agrega validación: si se usa fuera del Provider, tira error
// - Mejor experiencia de desarrollo
export const useAuth = () => {
  // Intentar obtener el contexto
  const context = useContext(AuthContext);
  
  // Si no hay contexto, significa que el componente no está dentro de <AuthProvider>
  // Esto es un error de desarrollo, por eso lanzamos un error claro
  if (!context) {
    throw new Error('useAuth debe usarse dentro de AuthProvider');
  }
  
  // Si hay contexto, devolverlo
  return context;
};


// 3. PROVIDER (Componente que envuelve la app)
//
// AuthProvider es un componente que:
// - Mantiene el estado de autenticación (user, loading, isAuthenticated)
// - Provee funciones para modificar ese estado (login, logout)
// - Se coloca en la raíz de la app para que todos los componentes tengan acceso
export const AuthProvider = ({ children }) => {
  
  // ================================================================
  // 3.1 ESTADOS GLOBALES
  // ================================================================
  
  /**
   * user: Objeto con los datos del usuario logueado
   * Ejemplo: { id, username, email, name, roles }
   */
  const [user, setUser] = useState(null);
  
  /**
   * loading: Estado de carga inicial
   * - true: Todavía estamos verificando si hay sesión guardada
   * - false: Ya terminamos de verificar
   */
  const [loading, setLoading] = useState(true);
  
  /**
   * isAuthenticated: Booleano que indica si hay un usuario logueado
   * - true: El usuario tiene sesión activa
   * - false: No hay sesión o el token expiró
   */
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // 3.2 EFECTO INICIAL: Cargar usuario desde localStorage
  // 
  // Este efecto se ejecuta UNA SOLA VEZ cuando el componente se monta
  // (el array vacío [] como dependencia asegura eso)
  // 
  // ¿Qué hace?
  // 1. Busca en localStorage si hay un usuario guardado
  // 2. Si existe, lo carga en el estado global
  // 3. Configura el header de axios con el token
  // 4. Termina el estado de carga (loading = false)
  // 
  // Esto permite que si el usuario recarga la página, NO pierda la sesión
  useEffect(() => {
    const loadUser = () => {
      // Paso 1: Obtener usuario y token del localStorage
      const currentUser = authService.getCurrentUser();  // Devuelve el objeto usuario o null
      const token = authService.getToken();              // Devuelve el token o null
      
      // Paso 2: Si hay usuario Y token, la sesión es válida
      if (currentUser && token) {
        // Guardar usuario en el estado global de React
        setUser(currentUser);
        
        // Marcar como autenticado
        setIsAuthenticated(true);
        
        // Configurar el header de axios para TODAS las futuras requests
        // Así no tenemos que agregar el token manualmente en cada llamada
        api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      }
      
      // Paso 3: Terminar el estado de carga (importante para no mostrar pantalla en blanco)
      setLoading(false);
    };
    
    // Ejecutar la carga del usuario
    loadUser();
  }, []); // El array vacío [] significa: "ejecutar solo al montar el componente"

  // 3.3 FUNCIÓN DE LOGIN
  // 
  // ¿Qué hace?
  // 1. Llama al servicio de autenticación para hacer login
  // 2. Si es exitoso, actualiza el estado global con el usuario
  // 3. Si falla, devuelve el error
  // 
  // ¿Por qué actualizar el estado global?
  // - Para que React sepa que el usuario está logueado
  // - Para que todos los componentes que usen useAuth() se actualicen
  const login = async (email, password) => {
    // Paso 1: Llamar al servicio (que guarda en localStorage y configura headers)
    const result = await authService.login(email, password);
    
    // Paso 2: Si el login fue exitoso
    if (result.success) {
      // Actualizar estado global con los datos del usuario
      setUser(result.user);
      
      // Marcar como autenticado
      setIsAuthenticated(true);
      
      // Devolver éxito para que el componente sepa que puede redirigir
      return { success: true };
    }
    
    // Paso 3: Si falló, devolver el mensaje de error
    return { success: false, message: result.message };
  };


  // 3.4 FUNCIÓN DE LOGOUT
  // 
  // ¿Qué hace?
  // 1. Llama al servicio de autenticación para hacer logout
  //    (limpia localStorage, invalida token en Keycloak)
  // 2. Limpia el estado global de React
  // 3. Los componentes que usan useAuth() se actualizan automáticamente
  const logout = async () => {
    // Paso 1: Llamar al servicio (limpia localStorage y headers)
    await authService.logout();
    
    // Paso 2: Limpiar estado global
    setUser(null);              // Eliminar usuario del estado
    setIsAuthenticated(false);  // Marcar como no autenticado
    
    // Nota: No necesitamos redirigir aquí, cada componente que use logout
    // puede hacer su propia redirección (ej: navigate('/login'))
  };

  // ================================================================
  // 3.5 FUNCIONES AUXILIARES PARA VERIFICAR ROLES
  // ================================================================
  
  /**
   * Verificar si el usuario tiene un rol específico
   * @param {string} role - Nombre del rol a verificar (ej: 'admin', 'usuario')
   * @returns {boolean} - true si tiene el rol, false si no
   * 
   * Ejemplo:
   *   if (hasRole('admin')) { <button>Panel Admin</button> }
   */
  const hasRole = (role) => {
    // user?.roles usa optional chaining (si user es null, devuelve undefined)
    // .includes(role) verifica si el rol está en el array
    return user?.roles?.includes(role) || false;
  };

  /**
   * Verificar si el usuario es administrador
   * @returns {boolean} - true si es admin, false si no
   * 
   * Es un helper específico que llama a hasRole('admin')
   * Útil para simplificar código en componentes
   * 
   * Ejemplo:
   *   if (isAdmin()) { <button>Aprobar Reserva</button> }
   */
  const isAdmin = () => {
    return user?.roles?.includes('admin') || false;
  };

  // 3.6 VALORES QUE SE PROVEEN A TODA LA APP
  // 
  // Este objeto contiene todo lo que los componentes hijos pueden consumir
  // usando useAuth()
  const value = {
    user,                // Datos completos del usuario logueado
    loading,             // Estado de carga (true mientras se restaura sesión)
    isAuthenticated,     // Booleano: está logueado?
    login,               // Función para iniciar sesión
    logout,              // Función para cerrar sesión
    hasRole,             // Función para verificar rol específico
    isAdmin              // Función para verificar si es administrador
  };

  // 3.7 RETORNAR EL PROVIDER CON LOS VALORES
  // 
  // AuthContext.Provider es el componente que hace que los valores
  // estén disponibles para todos los componentes hijos.
  // 
  // Los children son todos los componentes dentro de <AuthProvider>
  // en App.jsx
  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};