// components/AulaSelect/AulaSelect.jsx - VERSIÓN SIMPLE (receptor de props)
import React from 'react';
import styles from './AulaSelect.module.css';

/**
 * Componente AulaSelect - Versión RECEPTORA
 * Recibe las aulas por props, NO hace su propia llamada
 */
const AulaSelect = ({ 
    value, 
    onChange, 
    error,
    aulas = [],              // ← Recibido desde el padre
    cargando = false,        // ← Recibido desde el padre
    required = false,
    disabled = false,
    placeholder = "Seleccione un aula",
    mostrarCapacidad = true,
    mostrarUbicacion = true,
    className = ''
}) => {
    const handleChange = (e) => {
        onChange?.(e);
    };

    return (
        <div className={`${styles.container} ${className}`}>
            <label htmlFor="aulaId" className={styles.label}>
                Aula {required && '*'}
            </label>
            
            <select
                id="aulaId"
                name="aulaId"
                value={value || ''}
                onChange={handleChange}
                className={`${styles.select} ${error ? styles.selectError : ''}`}
                disabled={disabled || cargando}
                required={required}
            >
                <option value="">
                    {cargando ? 'Cargando aulas...' : placeholder}
                </option>
                
                {!cargando && aulas.map(aula => (
                    <option key={aula.id} value={aula.id}>
                        {aula.nombre}
                        {mostrarCapacidad && ` (Cap: ${aula.capacidad})`}
                        {mostrarUbicacion && aula.ubicacion && ` - ${aula.ubicacion}`}
                    </option>
                ))}
            </select>
            
            {error && (
                <span className={styles.error}>{error}</span>
            )}
            
            {cargando && (
                <span className={styles.loading}>Cargando aulas...</span>
            )}
        </div>
    );
};

export default AulaSelect;