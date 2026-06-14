import React from 'react';
import styles from '../styles/Filters.module.css';

const Filters = ({ filters, onFilterChange, onApplyFilters, onClearFilters }) => {
    const recursosComunes = [
        'Proyector',
        'Pizarra blanca',
        'Computadoras',
        'Aire acondicionado',
        'Sistema de sonido',
        'Televisor'
    ];

    const handleChange = (e) => {
        const { name, value } = e.target;
        onFilterChange(name, value);
    };

    return (
        <div className={styles.filtersContainer}>
            <h3 className={styles.filtersTitle}>Filtros de búsqueda</h3>

            <div className={styles.filtersGrid}>
                <div className={styles.filterGroup}>
                    <label className={styles.filterLabel}>Capacidad mínima</label>
                    <input
                        type="number"
                        name="capacidad_min"
                        value={filters.capacidad_min}
                        onChange={handleChange}
                        placeholder="Ej: 20"
                        className={styles.filterInput}
                        min="0"
                    />
                </div>

                <div className={styles.filterGroup}>
                    <label className={styles.filterLabel}>Capacidad máxima</label>
                    <input
                        type="number"
                        name="capacidad_max"
                        value={filters.capacidad_max}
                        onChange={handleChange}
                        placeholder="Ej: 50"
                        className={styles.filterInput}
                        min="0"
                    />
                </div>

                <div className={styles.filterGroup}>
                    <label className={styles.filterLabel}>Recurso</label>
                    <select
                        name="recurso"
                        value={filters.recurso}
                        onChange={handleChange}
                        className={styles.filterSelect}
                    >
                        <option value="">Todos los recursos</option>
                        {recursosComunes.map((recurso, index) => (
                            <option key={index} value={recurso}>
                                {recurso}
                            </option>
                        ))}
                    </select>
                </div>

                <div className={styles.filterGroup}>
                    <label className={styles.filterLabel}>Ubicación</label>
                    <input
                        type="text"
                        name="ubicacion"
                        value={filters.ubicacion}
                        onChange={handleChange}
                        placeholder="Ej: Edificio Principal"
                        className={styles.filterInput}
                    />
                </div>
            </div>

            <div className={styles.filterActions}>
                <button onClick={onApplyFilters} className={styles.applyButton}>
                    Aplicar Filtros
                </button>
                <button onClick={onClearFilters} className={styles.clearButton}>
                    Limpiar Filtros
                </button>
            </div>
        </div>
    );
};

export default Filters;