// pages/CrearReserva.jsx - VERSIÓN CORREGIDA
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useReservaForm } from '../hooks/useReservaForm';
import { reservasService } from '../services/reservasService';
import { aulasService } from '../services/aulasService';
import FormInput from '../components/FormInput';
import FormTextarea from '../components/FormTextarea';
import AulaSelect from '../components/AulaSelect/AulaSelect';
import styles from './CrearReserva.module.css';

const CrearReserva = () => {
    const navigate = useNavigate();
    
    // Estados locales para aulas
    const [aulas, setAulas] = useState([]);
    const [aulasCargando, setAulasCargando] = useState(true);
    const [aulasError, setAulasError] = useState('');

    // Cargar aulas al montar el componente
    useEffect(() => {
        const cargarAulas = async () => {
            try {
                setAulasCargando(true);
                const response = await aulasService.obtenerAulas();
                
                if (response.success) {
                    // Filtrar solo aulas activas
                    const aulasActivas = response.data.filter(aula => aula.activa === true);
                    setAulas(aulasActivas);
                } else {
                    setAulasError('Error al cargar las aulas');
                }
            } catch (error) {
                console.error('Error cargando aulas:', error);
                setAulasError('Error al cargar las aulas');
            } finally {
                setAulasCargando(false);
            }
        };
        
        cargarAulas();
    }, []);

    // Hook del formulario (recibe las aulas cargadas)
    const {
        formData,
        errors,
        aulaSeleccionada,
        handleChange,
        validarFormulario,
        resetForm
    } = useReservaForm(aulas);  // ← Pasar aulas al hook

    const [enviando, setEnviando] = useState(false);
    const [mensajeExito, setMensajeExito] = useState('');
    const [mensajeError, setMensajeError] = useState('');

    // Función para formatear fecha a ISO con zona horaria local
    const formatearFechaLocal = (fechaLocal) => {
        if (!fechaLocal) return null;
        return new Date(fechaLocal).toISOString();
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMensajeExito('');
        setMensajeError('');

        if (!validarFormulario()) {
            return;
        }

        setEnviando(true);

        try {
            const datosParaEnviar = {
                aulaId: parseInt(formData.aulaId),
                fechaInicio: formatearFechaLocal(formData.fechaInicio),
                fechaFin: formatearFechaLocal(formData.fechaFin),
                cantidadPersonas: parseInt(formData.cantidadPersonas),
                motivo: formData.motivo.trim(),
                observaciones: formData.observaciones?.trim() || ''
            };

            console.log('📤 Enviando datos al backend:', datosParaEnviar);

            const response = await reservasService.crearReserva(datosParaEnviar);

            if (response.success) {
                setMensajeExito('¡Reserva creada exitosamente!');
                resetForm();
                
                setTimeout(() => {
                    navigate('/reservas');
                }, 2000);
            } else {
                setMensajeError(response.message || 'Error al crear la reserva');
            }
        } catch (error) {
            console.error('❌ Error detallado:', error);
            
            if (error.response?.data?.message) {
                setMensajeError(error.response.data.message);
            } else if (error.response?.data?.error) {
                setMensajeError(error.response.data.error);
            } else if (error.message) {
                setMensajeError(error.message);
            } else {
                setMensajeError('Error al crear la reserva. Por favor, intente nuevamente.');
            }
        } finally {
            setEnviando(false);
        }
    };

    return (
        <div className={styles.container}>
            <div className={styles.card}>
                <div className={styles.header}>
                    <h1 className={styles.title}>Crear Nueva Reserva</h1>
                    <p className={styles.subtitle}>
                        Complete el formulario para reservar un aula
                    </p>
                </div>

                {mensajeExito && (
                    <div className={styles.successMessage}>
                        {mensajeExito}
                    </div>
                )}

                {mensajeError && (
                    <div className={styles.errorMessage}>
                        {mensajeError}
                    </div>
                )}

                <form onSubmit={handleSubmit} className={styles.form}>
                    {/* Pasar aulas y cargando como props */}
                    <AulaSelect
                        value={formData.aulaId}
                        onChange={handleChange}
                        error={errors.aulaId}
                        aulas={aulas}              // ← Pasar aulas cargadas
                        cargando={aulasCargando}   // ← Pasar estado de carga
                        required
                        mostrarCapacidad={true}
                        mostrarUbicacion={true}
                    />

                    <div className={styles.row}>
                        <div className={styles.col}>
                            <FormInput
                                label="Fecha y Hora de Inicio"
                                name="fechaInicio"
                                type="datetime-local"
                                value={formData.fechaInicio}
                                onChange={handleChange}
                                error={errors.fechaInicio}
                                required
                            />
                        </div>
                        <div className={styles.col}>
                            <FormInput
                                label="Fecha y Hora de Fin"
                                name="fechaFin"
                                type="datetime-local"
                                value={formData.fechaFin}
                                onChange={handleChange}
                                error={errors.fechaFin}
                                required
                            />
                        </div>
                    </div>

                    <FormInput
                        label="Cantidad de Personas"
                        name="cantidadPersonas"
                        type="number"
                        value={formData.cantidadPersonas}
                        onChange={handleChange}
                        error={errors.cantidadPersonas}
                        required
                        min="1"
                        max={aulaSeleccionada?.capacidad || 999}
                    />

                    <FormInput
                        label="Motivo de la Reserva"
                        name="motivo"
                        type="text"
                        value={formData.motivo}
                        onChange={handleChange}
                        error={errors.motivo}
                        required
                        placeholder="Ej: Clase de programación, Reunión de equipo, etc."
                    />

                    <FormTextarea
                        label="Observaciones"
                        name="observaciones"
                        value={formData.observaciones}
                        onChange={handleChange}
                        error={errors.observaciones}
                        placeholder="Información adicional (equipo necesario, requisitos especiales, etc.)"
                        rows={4}
                    />

                    <div className={styles.actions}>
                        <button
                            type="button"
                            onClick={() => navigate('/reservas')}
                            className={styles.cancelButton}
                            disabled={enviando}
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            className={styles.submitButton}
                            disabled={enviando}
                        >
                            {enviando ? 'Creando Reserva...' : 'Crear Reserva'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CrearReserva;