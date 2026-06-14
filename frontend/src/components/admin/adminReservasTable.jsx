/**
 * ================================================================
 * TABLA DE RESERVAS PARA ADMINISTRADORES
 * ================================================================
 * 
 * Muestra listado de reservas con acciones: aprobar, rechazar, cancelar
 * 
 * ================================================================
 */

import { useState } from 'react';

const AdminReservasTable = ({ 
    reservas, 
    loading, 
    onAprobar, 
    onRechazar, 
    onCancelar,
    onVerDetalle 
}) => {
    const [accionLoading, setAccionLoading] = useState(null);

    const getEstadoColor = (estado) => {
        switch (estado) {
            case 'pendiente': return '#ff9800';
            case 'aprobada': return '#4caf50';
            case 'rechazada': return '#f44336';
            case 'cancelada': return '#9e9e9e';
            default: return '#d3d3d3';
        }
    };

    const getEstadoTexto = (estado) => {
        switch (estado) {
            case 'pendiente': return 'Pendiente';
            case 'aprobada': return 'Aprobada';
            case 'rechazada': return 'Rechazada';
            case 'cancelada': return 'Cancelada';
            default: return estado;
        }
    };

    const formatDate = (fecha) => {
        if (!fecha) return 'No especificada';
        const date = new Date(fecha);
        return date.toLocaleDateString('es-ES', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        });
    };

    const formatTime = (fecha) => {
        if (!fecha) return '';
        const date = new Date(fecha);
        return date.toLocaleTimeString('es-ES', {
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const handleAction = async (action, id) => {
        setAccionLoading(id);
        try {
            if (action === 'aprobar') await onAprobar(id);
            if (action === 'rechazar') await onRechazar(id);
            if (action === 'cancelar') await onCancelar(id);
        } finally {
            setAccionLoading(null);
        }
    };

    if (loading) {
        return (
            <div style={{ textAlign: 'center', padding: '3rem', color: '#d3d3d3' }}>
                Cargando reservas...
            </div>
        );
    }

    if (reservas.length === 0) {
        return (
            <div style={{ textAlign: 'center', padding: '3rem', color: '#d3d3d3' }}>
                No hay reservas para mostrar
            </div>
        );
    }

    return (
        <div style={{ overflowX: 'auto' }}>
            <table style={{
                width: '100%',
                borderCollapse: 'collapse',
                backgroundColor: '#1f2029',
                borderRadius: '12px',
                overflow: 'hidden'
            }}>
                <thead>
                    <tr style={{ backgroundColor: '#2a2b3a' }}>
                        <th style={{ padding: '1rem', textAlign: 'left', color: '#ffeba7' }}>ID</th>
                        <th style={{ padding: '1rem', textAlign: 'left', color: '#ffeba7' }}>Aula</th>
                        <th style={{ padding: '1rem', textAlign: 'left', color: '#ffeba7' }}>Usuario</th>
                        <th style={{ padding: '1rem', textAlign: 'left', color: '#ffeba7' }}>Fecha</th>
                        <th style={{ padding: '1rem', textAlign: 'left', color: '#ffeba7' }}>Horario</th>
                        <th style={{ padding: '1rem', textAlign: 'left', color: '#ffeba7' }}>Personas</th>
                        <th style={{ padding: '1rem', textAlign: 'left', color: '#ffeba7' }}>Motivo</th>
                        <th style={{ padding: '1rem', textAlign: 'center', color: '#ffeba7' }}>Estado</th>
                        <th style={{ padding: '1rem', textAlign: 'center', color: '#ffeba7' }}>Acciones</th>
                    </tr>
                </thead>
                <tbody>
                    {reservas.map((reserva, index) => (
                        <tr 
                            key={reserva.id}
                            style={{
                                borderBottom: index < reservas.length - 1 ? '1px solid #2a2b3a' : 'none',
                                cursor: 'pointer', color: '#fcf9f1'
                            }}
                            onClick={() => onVerDetalle?.(reserva.id)}
                        >
                            <td style={{ padding: '1rem', color: '#fcf9f1' }}>{reserva.id}</td>
                            <td style={{ padding: '1rem', color: '#fcf9f1' }}>{reserva.aula?.nombre || reserva.aulaId}</td>
                            <td style={{ padding: '1rem', color: '#fcf9f1' }}>{reserva.usuario?.email || reserva.usuarioId}</td>
                            <td style={{ padding: '1rem', color: '#fcf9f1' }}>{formatDate(reserva.fechaInicio)}</td>
                            <td style={{ padding: '1rem', color: '#fcf9f1' }}>
                                {formatTime(reserva.fechaInicio)} - {formatTime(reserva.fechaFin)}
                            </td>
                            <td style={{ padding: '1rem', color: '#fcf9f1' }}>{reserva.cantidadPersonas || '-'}</td>
                            <td style={{ padding: '1rem', maxWidth: '200px', overflow: 'hidden', 
                                textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: '#fcf9f1' }}>
                                {reserva.motivo || '-'}
                            </td>
                            <td style={{ padding: '1rem', textAlign: 'center', color: '#fcf9f1' }}>
                                <span style={{
                                    backgroundColor: getEstadoColor(reserva.estado),
                                    color: '#1f2029',
                                    padding: '0.25rem 0.75rem',
                                    borderRadius: '20px',
                                    fontSize: '0.8rem',
                                    fontWeight: 'bold'
                                }}>
                                    {getEstadoTexto(reserva.estado)}
                                </span>
                            </td>
                            <td style={{ padding: '1rem', textAlign: 'center' }}>
                                <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                                    {reserva.estado === 'pendiente' && (
                                        <>
                                            <button
                                                onClick={(e) => { e.stopPropagation(); handleAction('aprobar', reserva.id); }}
                                                disabled={accionLoading === reserva.id}
                                                style={{
                                                    background: '#4caf50',
                                                    border: 'none',
                                                    borderRadius: '6px',
                                                    padding: '0.3rem 0.8rem',
                                                    color: 'white',
                                                    cursor: 'pointer',
                                                    fontSize: '0.8rem'
                                                }}
                                                title="Aprobar"
                                            >
                                                ✅
                                            </button>
                                            <button
                                                onClick={(e) => { e.stopPropagation(); handleAction('rechazar', reserva.id); }}
                                                disabled={accionLoading === reserva.id}
                                                style={{
                                                    background: '#f44336',
                                                    border: 'none',
                                                    borderRadius: '6px',
                                                    padding: '0.3rem 0.8rem',
                                                    color: 'white',
                                                    cursor: 'pointer',
                                                    fontSize: '0.8rem'
                                                }}
                                                title="Rechazar"
                                            >
                                                ❌
                                            </button>
                                        </>
                                    )}
                                    {(reserva.estado === 'pendiente' || reserva.estado === 'aprobada') && (
                                        <button
                                            onClick={(e) => { e.stopPropagation(); handleAction('cancelar', reserva.id); }}
                                            disabled={accionLoading === reserva.id}
                                            style={{
                                                background: '#9e9e9e',
                                                border: 'none',
                                                borderRadius: '6px',
                                                padding: '0.3rem 0.8rem',
                                                color: 'white',
                                                cursor: 'pointer',
                                                fontSize: '0.8rem'
                                            }}
                                            title="Cancelar"
                                        >
                                            🗑️
                                        </button>
                                    )}
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default AdminReservasTable;