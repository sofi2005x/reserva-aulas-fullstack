import React from 'react';
import AulaCard from './AulaCard';
import styles from '../styles/AulasGrid.module.css';

const AulasGrid = ({ aulas, loading, error }) => {
    if (loading) {
        return (
            <div className={styles.loadingContainer}>
                <div className={styles.spinner}></div>
                <p>Cargando aulas...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className={styles.errorContainer}>
                <span className={styles.errorIcon}>⚠️</span>
                <p className={styles.errorMessage}>{error}</p>
                <button className={styles.retryButton} onClick={() => window.location.reload()}>
                    Reintentar
                </button>
            </div>
        );
    }

    if (aulas.length === 0) {
        return (
            <div className={styles.emptyContainer}>
                <span className={styles.emptyIcon}>🏫</span>
                <p>No se encontraron aulas disponibles</p>
                <p className={styles.emptySubtext}>Intenta con otros filtros</p>
            </div>
        );
    }

    return (
        <div className={styles.grid}>
            {aulas.map((aula) => (
                <AulaCard key={aula.id} aula={aula} />
            ))}
        </div>
    );
};

export default AulasGrid;