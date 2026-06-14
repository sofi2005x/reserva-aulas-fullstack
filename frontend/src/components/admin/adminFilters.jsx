// components/AdminFilters.jsx (ACTUALIZADO)
import { useState, useEffect } from 'react';
import { useAulas } from '../../hooks/useAulas';  // ← Mismo hook reutilizable

const AdminFilters = ({ filters, onFilterChange }) => {
    const [localFilters, setLocalFilters] = useState(filters);
    
    // Usar el mismo hook que en CrearReserva
    const { aulas, cargando: aulasCargando } = useAulas(true);

    useEffect(() => {
        setLocalFilters(filters);
    }, [filters]);

    const handleChange = (field, value) => {
        const newFilters = { ...localFilters, [field]: value };
        setLocalFilters(newFilters);
        onFilterChange(newFilters);
    };

    const handleReset = () => {
        const resetFilters = { estado: '', aulaId: '', search: '' };
        setLocalFilters(resetFilters);
        onFilterChange(resetFilters);
    };

    const estados = [
        { value: '', label: 'Todos' },
        { value: 'pendiente', label: 'Pendientes' },
        { value: 'aprobada', label: 'Aprobadas' },
        { value: 'rechazada', label: 'Rechazadas' },
        { value: 'cancelada', label: 'Canceladas' }
    ];

    return (
        <div style={{
            backgroundColor: '#1f2029',
            padding: '1rem',
            borderRadius: '12px',
            marginBottom: '1.5rem'
        }}>
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '1rem',
                alignItems: 'flex-end'
            }}>
                <div>
                    <label style={{ fontSize: '0.8rem', color: '#d3d3d3', marginBottom: '0.3rem', display: 'block' }}>
                        Estado
                    </label>
                    <select
                        value={localFilters.estado || ''}
                        onChange={(e) => handleChange('estado', e.target.value)}
                        style={{
                            width: '100%',
                            padding: '0.6rem',
                            backgroundColor: '#2a2b3a',
                            border: '1px solid #3a3b4a',
                            borderRadius: '6px',
                            color: '#fff',
                            fontSize: '0.9rem'
                        }}
                    >
                        {estados.map(estado => (
                            <option key={estado.value} value={estado.value}>
                                {estado.label}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Filtro por aula - AHORA MÁS SIMPLE */}
                <div>
                    <label style={{ fontSize: '0.8rem', color: '#d3d3d3', marginBottom: '0.3rem', display: 'block' }}>
                        Aula
                    </label>
                    <select
                        value={localFilters.aulaId || ''}
                        onChange={(e) => handleChange('aulaId', e.target.value)}
                        disabled={aulasCargando}
                        style={{
                            width: '100%',
                            padding: '0.6rem',
                            backgroundColor: '#2a2b3a',
                            border: '1px solid #3a3b4a',
                            borderRadius: '6px',
                            color: '#fff',
                            fontSize: '0.9rem'
                        }}
                    >
                        <option value="">Todas las aulas</option>
                        {aulas.map(aula => (
                            <option key={aula.id} value={aula.id}>
                                {aula.nombre} - Cap: {aula.capacidad}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Búsqueda y Reset (igual que antes) */}
                <div>
                    <label style={{ fontSize: '0.8rem', color: '#d3d3d3', marginBottom: '0.3rem', display: 'block' }}>
                        Buscar
                    </label>
                    <input
                        type="text"
                        value={localFilters.search || ''}
                        onChange={(e) => handleChange('search', e.target.value)}
                        placeholder="Motivo u observaciones..."
                        style={{
                            width: '100%',
                            padding: '0.6rem',
                            backgroundColor: '#2a2b3a',
                            border: '1px solid #3a3b4a',
                            borderRadius: '6px',
                            color: '#fff',
                            fontSize: '0.9rem'
                        }}
                    />
                </div>

                <div>
                    <button
                        onClick={handleReset}
                        style={{
                            width: '100%',
                            padding: '0.6rem',
                            backgroundColor: '#3a3b4a',
                            border: '1px solid #ffeba7',
                            borderRadius: '6px',
                            color: '#ffeba7',
                            cursor: 'pointer',
                            fontSize: '0.9rem'
                        }}
                    >
                        Limpiar filtros
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AdminFilters;