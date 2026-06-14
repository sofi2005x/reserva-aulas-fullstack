/**
 * ================================================================
 * PANEL DE ADMINISTRACIÓN - RESÚMEN DE RESERVAS
 * ================================================================
 * 
 * Muestra una tabla con todas las reservas y permite:
 * - Filtrar por estado, aula y texto
 * - Aprobar, rechazar o cancelar reservas
 * - Ver estadísticas en tarjetas
 * - Ver detalle de cada reserva
 * 
 * ================================================================
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import adminService from '../services/adminService';
import AdminStatsCards from '../components/admin/AdminStatsCards';
import AdminFilters from '../components/admin/AdminFilters';
import AdminReservasTable from '../components/admin/AdminReservasTable';
import '../styles/admin.css';

const PanelAdminResumen = () => {
    const navigate = useNavigate();
    const { isAdmin } = useAuth();
    
    // Estados
    const [reservas, setReservas] = useState([]);
    const [stats, setStats] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [filters, setFilters] = useState({
        estado: '',
        aulaId: '',
        search: ''
    });
    const [aulas, setAulas] = useState([]);

    // Verificar permisos
    useEffect(() => {
        if (!isAdmin()) {
            navigate('/');
        }
    }, [isAdmin, navigate]);

    // Cargar datos iniciales
    useEffect(() => {
        cargarDatos();
        cargarAulas();
    }, []);

    // Cargar cuando cambian los filtros
    useEffect(() => {
        cargarReservas();
    }, [filters]);

    const cargarDatos = async () => {
        try {
            setLoading(true);
            const estadisticas = await adminService.getEstadisticas();
            setStats(estadisticas);
        } catch (err) {
            console.error('Error cargando estadísticas:', err);
            setError('Error al cargar las estadísticas');
        } finally {
            setLoading(false);
        }
    };

    const cargarReservas = async () => {
        try {
            setLoading(true);
            const response = await adminService.getAllReservas(filters);
            setReservas(response.data || []);
        } catch (err) {
            console.error('Error cargando reservas:', err);
            setError('Error al cargar las reservas');
        } finally {
            setLoading(false);
        }
    };

    const cargarAulas = async () => {
        try {
            const response = await adminService.getAllAulas?.();
            if (response?.data) {
                setAulas(response.data);
            }
        } catch (err) {
            console.error('Error cargando aulas:', err);
        }
    };

    const handleFilterChange = (newFilters) => {
        setFilters(newFilters);
    };

    const handleAprobar = async (id) => {
        try {
            await adminService.aprobarReserva(id);
            await cargarReservas();
            await cargarDatos();
        } catch (err) {
            console.error('Error al aprobar:', err);
            alert(err.response?.data?.message || 'Error al aprobar la reserva');
        }
    };

    const handleRechazar = async (id) => {
        try {
            await adminService.rechazarReserva(id);
            await cargarReservas();
            await cargarDatos();
        } catch (err) {
            console.error('Error al rechazar:', err);
            alert(err.response?.data?.message || 'Error al rechazar la reserva');
        }
    };

    const handleCancelar = async (id) => {
        try {
            await adminService.cancelarReserva(id);
            await cargarReservas();
            await cargarDatos();
        } catch (err) {
            console.error('Error al cancelar:', err);
            alert(err.response?.data?.message || 'Error al cancelar la reserva');
        }
    };

    const handleVerDetalle = (id) => {
        navigate(`/reservas/${id}`);
    };

    return (
        <div className="admin-panel">
            <div className="admin-header">
                <h1>Panel de Administración</h1>
                <p>Gestión de reservas - {new Date().toLocaleDateString('es-ES')}</p>
            </div>

            {error && (
                <div className="admin-error">
                    {error}
                    <button onClick={() => setError('')}>×</button>
                </div>
            )}

            <AdminStatsCards stats={stats} loading={loading} />

            <AdminFilters 
                filters={filters}
                onFilterChange={handleFilterChange}
                aulas={aulas}
            />

            <div className="admin-table-container">
                <AdminReservasTable 
                    reservas={reservas}
                    loading={loading}
                    onAprobar={handleAprobar}
                    onRechazar={handleRechazar}
                    onCancelar={handleCancelar}
                    onVerDetalle={handleVerDetalle}
                />
            </div>
        </div>
    );
};

export default PanelAdminResumen;