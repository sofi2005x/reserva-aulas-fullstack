// hooks/useAulas.js - VERSIÓN FINAL
import { useState, useEffect } from 'react';
import { aulasService } from '../services/aulasService';

export const useAulas = (soloActivas = true) => {
    const [aulas, setAulas] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        let mounted = true;
        
        const fetchAulas = async () => {
            try {
                const response = await aulasService.obtenerAulas();
                
                if (!mounted) return;
                
                if (response.success) {
                    let data = response.data;
                    if (soloActivas) {
                        data = data.filter(aula => aula.activa === true);
                    }
                    setAulas(data);
                } else {
                    setError(response.message);
                }
            } catch (err) {
                if (!mounted) return;
                setError('Error al cargar las aulas');
            } finally {
                if (mounted) setCargando(false);
            }
        };
        
        fetchAulas();
        
        return () => {
            mounted = false;
        };
    }, [soloActivas]);

    const obtenerAulaPorId = (id) => {
        return aulas.find(aula => aula.id === parseInt(id));
    };

    return { aulas, cargando, error, obtenerAulaPorId };
};