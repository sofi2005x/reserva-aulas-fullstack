// src/App.jsx
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'  // Hook para acceder al estado de autenticación
import LoginForm from './pages/LoginForm'          // Página de login
import Register from './pages/Register'            // Página de registro
import Home from './pages/Home'                    // Página principal (dashboard)
import CrearReserva from './pages/CrearReserva';
import PanelAdminResumen from './pages/PanelAdminResumen';
import UsuariosPage from './pages/UsuariosPage'    // Página de gestión de usuarios (solo admin)
import ListadoReservas from './pages/ListadoReservas'
import DetalleReserva from './pages/DetalleReserva'

import MainLayout from './layouts/MainLayout';
// COMPONENTE PARA RUTAS QUE REQUIEREN AUTENTICACIÓN
// 
// PROTECTED ROUTE:
// - Verifica que el usuario esté logueado antes de mostrar la página
// - Si NO está logueado → redirige a /login
// - Si está logueado → muestra el contenido (children)
// - Mientras carga, no muestra nada (return null)
function ProtectedRoute({ children }) {
    const { isAuthenticated, loading } = useAuth()
    
    // Si aún está cargando el estado de autenticación, no mostrar nada
    if (loading) return <div>Cargando...</div>;
    
    // Si está autenticado, mostrar la página
    // Si no, redirigir a login con replace (no guarda en historial)
    return isAuthenticated ? children : <Navigate to="/login" replace />
}


// COMPONENTE PARA RUTAS QUE REQUIEREN SER ADMINISTRADOR
// 
// ADMIN ROUTE:
// - Verifica que el usuario sea ADMINISTRADOR
// - Primero: si no está autenticado → redirige a /login
// - Segundo: si está autenticado pero NO es admin → redirige a home (/)
// - Tercero: si es admin → muestra el contenido
function AdminRoute({ children }) {
    const { isAdmin, isAuthenticated, loading } = useAuth()
    
    // Si aún está cargando, no mostrar nada
    if (loading) return <div>Cargando...</div>;
    
    // Paso 1: Si no está autenticado, ir a login
    if (!isAuthenticated) return <Navigate to="/login" replace />
    
    // Paso 2: Si está autenticado pero no es admin, ir a home
    if (!isAdmin) return <Navigate to="/" replace />
    
    // Paso 3: Es admin, mostrar la página
    return children
}

// Componente que envuelve las páginas con el layout
function LayoutWrapper({ children }) {
    return <MainLayout>{children}</MainLayout>;
}


// ================================================================
// COMPONENTE PRINCIPAL APP
// ================================================================
// 
// BrowserRouter: Provee el contexto de navegación (rutas)
// Routes: Contenedor de todas las rutas
// Route: Define una ruta específica
// AuthProvider: Provee el estado de autenticación global
// 
// ================================================================
export default function App() {
    return (
        <BrowserRouter>
            {/* IMPORTANTE: AuthProvider DEBE envolver TODO para que useAuth funcione */}
            <AuthProvider>
                <Routes>
                    {/* ============================================ */}
                    {/* RUTAS PÚBLICAS (sin autenticación) */}
                    {/* CUALQUIER PERSONA PUEDE ACCEDER */}
                    {/* ============================================ */}
                    
                    {/* 
                        Ruta: /login
                        - Página para iniciar sesión
                        - Acceso: Público (sin token)
                        - NO tiene navbar
                    */}
                    <Route path="/login" element={<LoginForm />} />

                    {/* 
                        Ruta: /register
                        - Página para registrar nuevo usuario
                        - Acceso: Público (sin token)
                        - NO tiene navbar
                    */}
                    <Route path="/register" element={<Register />} />

                    {/* ============================================ */}
                    {/* RUTAS PROTEGIDAS (requieren autenticación) */}
                    {/* CUALQUIER USUARIO LOGUEADO PUEDE ACCEDER */}
                    {/* TODAS ESTAS RUTAS TIENEN NAVBAR */}
                    {/* ============================================ */}
                    
                    {/* 
                        Ruta: /
                        - Página principal / Dashboard
                        - Acceso: Solo usuarios logueados
                        - Muestra: Resumen de reservas, próximas reservas, etc.
                    */}
                    <Route path="/" element={
                        <ProtectedRoute>
                            <LayoutWrapper>
                                <Home />
                            </LayoutWrapper>
                        </ProtectedRoute>
                    } />

                    {/* 
                        Ruta: /reservas/nueva
                        - Formulario para crear una nueva reserva
                        - Acceso: Solo usuarios logueados
                        - Muestra: Formulario con selección de aula, fechas, etc.
                    */}
                    <Route path="/reservas/nueva" element={
                        <ProtectedRoute>
                            <LayoutWrapper>
                                <CrearReserva />
                            </LayoutWrapper>
                        </ProtectedRoute>
                    } />

                    {/* 
                        Ruta: /reservas
                        - Listado de reservas con filtros
                        - Acceso: Solo usuarios logueados
                        - Muestra: Todas las reservas del usuario (admin ve todas)
                        - Incluye: Filtros por fecha, estado, aula, paginación
                        - PENDIENTE: Implementar componente ListadoReservas
                    */}
                    <Route path="/reservas" element={
                        <ProtectedRoute>
                            <LayoutWrapper>
                                <ListadoReservas/>
                            </LayoutWrapper>
                        </ProtectedRoute>
                    } />

                    <Route path="/reservas/:id" element={
                        <ProtectedRoute>
                            <LayoutWrapper>
                                <DetalleReserva/>
                            </LayoutWrapper>
                        </ProtectedRoute>
                    } />

                    {/* ============================================ */}
                    {/* RUTAS SOLO PARA ADMINISTRADORES */}
                    {/* SOLO USUARIOS CON ROL 'admin' PUEDEN ACCEDER */}
                    {/* TODAS ESTAS RUTAS TIENEN NAVBAR */}
                    {/* ============================================ */}
                    
                    {/* 
                        Ruta: /admin/panel
                        - Panel de administración de usuarios
                        - Acceso: SOLO usuarios con rol 'admin'
                        - Muestra: Gestión de usuarios (UsuariosPage)
                    */}
                    <Route path="/admin/panel" element={
                        <AdminRoute>
                            <LayoutWrapper>
                                <UsuariosPage />
                            </LayoutWrapper>
                        </AdminRoute>
                    } />

                    {/* 
                        Ruta: /panel-admin/reservas/resumen
                        - Panel de administración de reservas
                        - Acceso: SOLO usuarios con rol 'admin'
                        - Muestra: 
                            * Tarjetas con estadísticas de reservas
                            * Tabla de reservas con filtros
                            * Acciones: aprobar, rechazar, cancelar
                    */}
                    <Route path="/panel-admin/reservas/resumen" element={
                        <AdminRoute>
                            <LayoutWrapper>
                                <PanelAdminResumen />
                            </LayoutWrapper>
                        </AdminRoute>
                    } />

                    {/* ============================================ */}
                    {/* RUTA COMODÍN 404 - PÁGINA NO ENCONTRADA */}
                    {/* ============================================ */}
                    
                    {/* 
                        Ruta: * (cualquier ruta no definida arriba)
                        - Muestra: Página de error 404
                        - Acceso: Público (cualquiera)
                        - Tiene navbar si el usuario está autenticado
                    */}
                    <Route path="*" element={
                        <LayoutWrapper>
                            <div style={{ 
                                textAlign: 'center', 
                                padding: '80px 20px',
                                backgroundColor: '#1f2029',
                                minHeight: 'calc(100vh - 150px)'
                            }}>
                                <h1 style={{ color: '#ffeba7', fontSize: '4rem', marginBottom: '1rem' }}>404</h1>
                                <p style={{ color: '#d3d3d3', fontSize: '1.2rem', marginBottom: '2rem' }}>
                                    Página no encontrada
                                </p>
                                <a 
                                    href="/" 
                                    style={{
                                        color: '#ffeba7',
                                        textDecoration: 'none',
                                        border: '1px solid #ffeba7',
                                        padding: '0.5rem 1rem',
                                        borderRadius: '6px',
                                        transition: 'all 0.3s ease'
                                    }}
                                    onMouseEnter={(e) => {
                                        e.target.style.backgroundColor = '#ffeba7';
                                        e.target.style.color = '#1f2029';
                                    }}
                                    onMouseLeave={(e) => {
                                        e.target.style.backgroundColor = 'transparent';
                                        e.target.style.color = '#ffeba7';
                                    }}
                                >
                                    Volver al inicio
                                </a>
                            </div>
                        </LayoutWrapper>
                    } />
                </Routes>
            </AuthProvider>
        </BrowserRouter>
    );
}