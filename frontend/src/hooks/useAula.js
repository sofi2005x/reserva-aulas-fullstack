import { useState, useEffect, useCallback } from 'react';
import { aulasService } from '../services/aulasService';

export const useAulas = () => {
    const [aulas, setAulas] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [filters, setFilters] = useState({
        capacidad_min: '',
        capacidad_max: '',
        recurso: '',
        ubicacion: ''
    });

    // Cargar todas las aulas
    const cargarAulas = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await aulasService.obtenerAulas();

            if (response.success) {
                // Filtrar solo aulas activas
                const aulasActivas = response.data.filter(aula => aula.activa === true);
                setAulas(aulasActivas);
            } else {
                setError('Error al cargar las aulas');
            }
        } catch (err) {
            setError(err.message || 'Error al conectar con el servidor');
            console.error('Error cargando aulas:', err);
        } finally {
            setLoading(false);
        }
    }, []);

    // Aplicar filtros localmente
    const aplicarFiltros = useCallback(() => {
        const filtrarAulas = async () => {
            try {
                setLoading(true);
                const filtrosActivos = Object.fromEntries(
                    Object.entries(filters).filter(([_, value]) => value !== '')
                );

                if (Object.keys(filtrosActivos).length === 0) {
                    // Sin filtros activos, cargar todas
                    await cargarAulas();
                } else {
                    // Con filtros, llamar al endpoint filtrado
                    const response = await aulasService.obtenerAulasFiltradas(filtrosActivos);
                    if (response.success) {
                        const aulasActivas = response.data.filter(aula => aula.activa === true);
                        setAulas(aulasActivas);
                    }
                }
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        filtrarAulas();
    }, [filters, cargarAulas]);

    // Cargar aulas al montar el componente
    useEffect(() => {
        cargarAulas();
    }, [cargarAulas]);

    // Actualizar un filtro específico
    const actualizarFiltro = (nombre, valor) => {
        setFilters(prev => ({
            ...prev,
            [nombre]: valor
        }));
    };

    // Limpiar todos los filtros
    const limpiarFiltros = () => {
        setFilters({
            capacidad_min: '',
            capacidad_max: '',
            recurso: '',
            ubicacion: ''
        });
    };

    return {
        aulas,
        loading,
        error,
        filters,
        actualizarFiltro,
        aplicarFiltros,
        limpiarFiltros,
        recargarAulas: cargarAulas
    };
};