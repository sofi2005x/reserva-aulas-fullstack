/**
 * ================================================================
 * PÁGINA DE INICIO DE SESIÓN (LOGIN)
 * ================================================================
 * 
 * Esta página permite a los usuarios autenticarse en el sistema.
 * 
 * FLUJO:
 * 1. Usuario ingresa email y contraseña
 * 2. Se valida que los campos no estén vacíos
 * 3. Se llama al contexto de autenticación (useAuth)
 * 4. El contexto se comunica con el backend vía authService
 * 5. Si es exitoso, guarda tokens y redirige al dashboard
 * 6. Si falla, muestra mensaje de error
 * 
 * ================================================================
 */

// Importaciones necesarias
import { useState } from 'react';           // Hook para manejar estado local del formulario
import { useNavigate } from 'react-router-dom';  // Hook para redirigir después del login
import { useAuth } from '../context/AuthContext';  // Hook para acceder a la función login del contexto
import MensajeError from './MensajeError';   // Componente para mostrar errores
import '../styles/Login.css';               // Estilos específicos del login

const Login = () => {
  // ================================================================
  // HOOKS
  // ================================================================
  
  /**
   * useNavigate: Permite redirigir programáticamente a otras rutas
   * Ejemplo: navigate('/') redirige a la página principal
   */
  const navigate = useNavigate();
  
  /**
   * useAuth: Hook personalizado que devuelve las funciones y estado del contexto
   * Extraemos solo la función 'login' porque es lo único que necesitamos aquí
   * El contexto también tiene 'user', 'logout', 'isAdmin', etc.
   */
  const { login } = useAuth();

  // ================================================================
  // ESTADOS LOCALES DEL COMPONENTE
  // ================================================================
  
  /**
   * formData: Estado que contiene los valores de los campos del formulario
   * - email: Correo electrónico ingresado por el usuario
   * - password: Contraseña ingresada por el usuario
   * 
   * Se actualiza cada vez que el usuario escribe en algún campo
   */
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  
  /**
   * error: Estado que almacena el mensaje de error a mostrar
   * - Inicialmente es string vacío (sin error)
   * - Si el login falla, se setea con el mensaje correspondiente
   * - Si el usuario empieza a escribir, se limpia automáticamente
   */
  const [error, setError] = useState('');
  
  /**
   * loading: Estado que indica si se está procesando la solicitud
   * - true: Muestra texto "Iniciando sesión..." y deshabilita el botón
   * - false: Muestra texto normal y botón habilitado
   * 
   * Previene múltiples envíos del formulario mientras se procesa
   */
  const [loading, setLoading] = useState(false);

  // ================================================================
  // MANEJADOR DE CAMBIO EN INPUTS
  // ================================================================
  /**
   * handleChange: Se ejecuta cada vez que el usuario escribe en un input
   * 
   * @param {Event} e - Evento del input (contiene name y value)
   * 
   * PASOS:
   * 1. Extrae 'name' y 'value' del elemento que disparó el evento
   * 2. Actualiza el estado formData con el nuevo valor
   * 3. Si hay un mensaje de error, lo borra (feedback inmediato)
   * 
   * El uso de spread operator (...prev) mantiene los otros campos intactos
   */
  const handleChange = (e) => {
    // Paso 1: Extraer nombre del campo y su valor
    const { name, value } = e.target;
    
    // Paso 2: Actualizar el estado del formulario
    setFormData(prev => ({
      ...prev,        // Mantener los otros campos (email o password)
      [name]: value   // Actualizar solo el campo que cambió
    }));
    
    // Paso 3: Limpiar mensaje de error cuando el usuario escribe
    if (error) setError('');
  };

  // ================================================================
  // MANEJADOR DE ENVÍO DEL FORMULARIO
  // ================================================================
  /**
   * handleSubmit: Se ejecuta cuando el usuario hace submit del formulario
   * 
   * @param {Event} e - Evento del formulario
   * 
   * PASOS:
   * 1. Prevenir el comportamiento por defecto (recargar página)
   * 2. Activar estado de carga (loading = true)
   * 3. Limpiar errores previos
   * 4. Llamar a la función login del contexto con email y password
   * 5. Si es exitoso, redirigir al dashboard (/)
   * 6. Si falla, mostrar mensaje de error
   * 7. Finalmente, desactivar estado de carga
   */
  const handleSubmit = async (e) => {
    // Paso 1: Prevenir que el formulario recargue la página
    e.preventDefault();
    
    // Paso 2: Activar estado de carga (deshabilita botón, muestra "Cargando...")
    setLoading(true);
    
    // Paso 3: Limpiar mensajes de error anteriores
    setError('');

    try {
      // Paso 4: Llamar a la función login del contexto
      // El contexto a su vez llama a authService.login()
      // authService se comunica con el backend y guarda tokens en localStorage
      const result = await login(formData.email, formData.password);
      
      // Paso 5: Verificar si el login fue exitoso
      if (result.success) {
        // Redirigir a la página principal (dashboard)
        // El ProtectedRoute en App.jsx verificará que está autenticado
        navigate('/');
      } else {
        // Mostrar el mensaje de error devuelto por el backend
        setError(result.message || 'Email o contraseña incorrectos');
      }
      
    } catch (err) {
      // Paso 6: Manejar errores inesperados
      // (error de red, servidor caído, etc.)
      setError('Error al conectar con el servidor');
      console.error('Error en login:', err);
    } finally {
      // Paso 7: Desactivar estado de carga (siempre se ejecuta, haya éxito o error)
      setLoading(false);
    }
  };

  // ================================================================
  // RENDERIZADO DEL COMPONENTE
  // ================================================================
  return (
    <div className="card">
      {/* Título del formulario */}
      <h4 className="title">Iniciar Sesión</h4>
      
      {/* 
        Componente de mensaje de error
        - Solo se muestra si 'error' no es string vacío
        - onCerrar: función para limpiar el error manualmente
      */}
      {error && (
        <MensajeError 
          mensaje={error} 
          onCerrar={() => setError('')}
          tipo="error"
        />
      )}
      
      {/* Formulario de login */}
      <form onSubmit={handleSubmit}>
        {/* Campo de EMAIL */}
        <div className="field">
          {/* Icono de usuario/email (SVG) */}
          <svg className="input-icon" viewBox="0 0 500 500" xmlns="http://www.w3.org/2000/svg">
            <path d="M207.8 20.73c-93.45 18.32-168.7 93.66-187 187.1c-27.64 140.9 68.65 266.2 199.1 285.1c19.01 2.888 36.17-12.26 36.17-31.49l.0001-.6631c0-15.74-11.44-28.88-26.84-31.24c-84.35-12.98-149.2-86.13-149.2-174.2c0-102.9 88.61-185.5 193.4-175.4c91.54 8.869 158.6 91.25 158.6 183.2l0 16.16c0 22.09-17.94 40.05-40 40.05s-40.01-17.96-40.01-40.05v-120.1c0-8.847-7.161-16.02-16.01-16.02l-31.98 .0036c-7.299 0-13.2 4.992-15.12 11.68c-24.85-12.15-54.24-16.38-86.06-5.106c-38.75 13.73-68.12 48.91-73.72 89.64c-9.483 69.01 43.81 128 110.9 128c26.44 0 50.43-9.544 69.59-24.88c24 31.3 65.23 48.69 109.4 37.49C465.2 369.3 496 324.1 495.1 277.2V256.3C495.1 107.1 361.2-9.332 207.8 20.73zM239.1 304.3c-26.47 0-48-21.56-48-48.05s21.53-48.05 48-48.05s48 21.56 48 48.05S266.5 304.3 239.1 304.3z"></path>
          </svg>
          
          {/* Input de email */}
          <input 
            autoComplete="off"           // Desactiva autocompletado del navegador
            id="logemail"                // ID para asociar con label (si hubiera)
            placeholder="Email"          // Texto de ayuda dentro del input
            className="input-field"      // Clase para estilos CSS
            name="email"                 // Nombre del campo (coincide con formData)
            type="email"                 // Tipo email (habilita validación básica del navegador)
            value={formData.email}       // Valor controlado por React
            onChange={handleChange}      // Función que actualiza el estado
            required                     // Campo obligatorio (validación HTML5)
            disabled={loading}           // Deshabilitar mientras carga
          />
        </div>
        
        {/* Campo de CONTRASEÑA */}
        <div className="field">
          {/* Icono de candado (SVG) */}
          <svg className="input-icon" viewBox="0 0 500 500" xmlns="http://www.w3.org/2000/svg">
            <path d="M80 192V144C80 64.47 144.5 0 224 0C303.5 0 368 64.47 368 144V192H384C419.3 192 448 220.7 448 256V448C448 483.3 419.3 512 384 512H64C28.65 512 0 483.3 0 448V256C0 220.7 28.65 192 64 192H80zM144 192H304V144C304 99.82 268.2 64 224 64C179.8 64 144 99.82 144 144V192z"></path>
          </svg>
          
          {/* Input de password */}
          <input 
            autoComplete="off"           // Desactiva autocompletado del navegador
            id="logpass"                 // ID para asociar con label (si hubiera)
            placeholder="Contraseña"     // Texto de ayuda dentro del input
            className="input-field"      // Clase para estilos CSS
            name="password"              // Nombre del campo (coincide con formData)
            type="password"              // Tipo password (oculta el texto)
            value={formData.password}    // Valor controlado por React
            onChange={handleChange}      // Función que actualiza el estado
            required                     // Campo obligatorio (validación HTML5)
            disabled={loading}           // Deshabilitar mientras carga
          />
        </div>
        
        {/* Botón de envío */}
        <button 
          className="btn"                // Clase para estilos CSS
          type="submit"                 // Tipo submit (activa el formulario)
          disabled={loading}            // Deshabilitar mientras se procesa
        >
          {/* Texto condicional según estado de carga */}
          {loading ? 'Iniciando sesión...' : 'Iniciar Sesión'}
        </button>
      </form>
    </div>
  );
};

export default Login;