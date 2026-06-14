/**
 * ================================================================
 * LAYOUT PRINCIPAL DE LA APLICACIÓN
 * ================================================================
 * 
 * Este layout envuelve todas las páginas que requieren navbar.
 * Incluye el Navbar fijo y el contenido de la página.
 * 
 * ================================================================
 */

import React from 'react';
import Navbar from '../components/layout/Navbar';
import styles from './MainLayout.module.css';

const MainLayout = ({ children }) => {
    return (
        <div className={styles.layout}>
            <Navbar />
            <main className={styles.mainContent}>
                {children}
            </main>
        </div>
    );
};

export default MainLayout;