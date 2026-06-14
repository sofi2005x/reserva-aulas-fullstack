/**
 * ================================================================
 * COMPONENTE DE NAVEGACIÓN (NAVBAR)
 * ================================================================
 * 
 * Barra de navegación fija que se muestra en todas las páginas.
 * Muestra diferentes opciones según el rol del usuario.
 * 
 * ================================================================
 */

/**
 * ================================================================
 * COMPONENTE DE NAVEGACIÓN (NAVBAR)
 * ================================================================
 * 
 * Barra de navegación fija que se muestra en todas las páginas.
 * Muestra diferentes opciones según el rol del usuario.
 * 
 * ================================================================
 */

import { 
  RiHomeFill,           // Home relleno
  RiCalendarFill,       // Calendario relleno
  RiAddCircleFill,      // Agregar relleno
  RiDashboardFill,      // Dashboard relleno
  RiDashboardLine,      // Dashboard línea (alternativo)
  RiMenuLine,           // Menú hamburguesa (contorno)
  RiCloseLine,          // Cerrar menú (X)
  RiLogoutCircleLine,   // Cerrar sesión
  RiBuildingLine,       // Edificio/Logo
  RiUserLine,           // Usuario
  RiAdminLine,          // Admin
  RiArrowDropDownLine,  // Flecha desplegable (opcional)
  RiAccountCircleLine   // Icono de cuenta/perfil
} from '@remixicon/react';


import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import styles from './Navbar.module.css';

const Navbar = () => {
    const navigate = useNavigate();
    const { user, isAuthenticated, logout, isAdmin } = useAuth();
    const [menuAbierto, setMenuAbierto] = useState(false);

    const handleLogout = async () => {
        await logout();
        navigate('/login');
        setMenuAbierto(false);
    };

    const toggleMenu = () => {
        setMenuAbierto(!menuAbierto);
    };

    // Si no está autenticado, no mostrar navbar
    if (!isAuthenticated) {
        return null;
    }

    return (
        <nav className={styles.navbar}>
            <div className={styles.navContainer}>
                {/* Logo / Marca */}
                <Link to="/" className={styles.logo}>
                    <RiBuildingLine className={styles.logoIcon} />
                    <span>Gestor de Reservas</span>
                </Link>

                {/* Botón hamburguesa (móvil) */}
                <button className={styles.menuButton} onClick={toggleMenu}>
                    {menuAbierto ? (
                        <RiCloseLine className={styles.menuIcon} />
                    ) : (
                        <RiMenuLine className={styles.menuIcon} />
                    )}
                </button>

                {/* Enlaces de navegación */}
                <div className={`${styles.navLinks} ${menuAbierto ? styles.open : ''}`}>
                    <Link to="/" className={styles.navLink} onClick={() => setMenuAbierto(false)}>
                        <RiHomeFill className={styles.icon} />
                        Home
                    </Link>
                    
                    <Link to="/reservas" className={styles.navLink} onClick={() => setMenuAbierto(false)}>
                        <RiCalendarFill className={styles.icon} />
                        Mis Reservas
                    </Link>
                    
                    <Link to="/reservas/nueva" className={styles.navLink} onClick={() => setMenuAbierto(false)}>
                        <RiAddCircleFill className={styles.icon} />
                        Nueva Reserva
                    </Link>

                    {/* Enlaces solo para administradores */}
                    {isAdmin() && (
                        <>
                            <Link to="/panel-admin/reservas/resumen" className={styles.navLink} onClick={() => setMenuAbierto(false)}>
                                <RiDashboardFill className={styles.icon} />
                                Dashboard Admin
                            </Link>
                            <Link to="/admin/panel" className={styles.navLink} onClick={() => setMenuAbierto(false)}>
                                <RiUserLine className={styles.icon} />
                                Usuarios
                            </Link>
                        </>
                    )}

                    {/* Separador 
                    <div className={styles.divider} />
                    */}

                    {/* Información del usuario */}
                    <div className={styles.userInfo}>
                        <div className={styles.dFlex}>
                            <RiAccountCircleLine className={styles.userIcon} />

                            <span className={styles.userName}>
                                {user?.name || user?.username || user?.email}
                            </span>
                        </div>

                        <div className={styles.userDetails}>
                            <span className={styles.userRole}>
                                {isAdmin() ? (
                                    <>
                                        <RiAdminLine className={styles.roleIcon} />
                                        Administrador
                                    </>
                                ) : (
                                    <>
                                        <RiUserLine className={styles.roleIcon} />
                                        Usuario
                                    </>
                                )}
                            </span>
                        </div>
                    </div>

                    {/* Botón de logout */}
                    <button onClick={handleLogout} className={styles.logoutButton}>
                        <RiLogoutCircleLine className={styles.icon} />
                        Cerrar Sesión
                    </button>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;