// hooks/useReservaForm.js - Versión SIN carga de aulas
import { useState, useEffect } from 'react';

export const useReservaForm = (aulas = []) => {  // ← Recibe aulas por parámetro
    const [formData, setFormData] = useState({
        aulaId: '',
        fechaInicio: '',
        fechaFin: '',
        cantidadPersonas: '',
        motivo: '',
        observaciones: ''
    });
    
    const [errors, setErrors] = useState({});
    const [aulaSeleccionada, setAulaSeleccionada] = useState(null);

    // Actualizar aula seleccionada cuando cambia aulaId o aulas
    useEffect(() => {
        if (formData.aulaId && aulas.length > 0) {
            const aula = aulas.find(a => a.id === parseInt(formData.aulaId));
            setAulaSeleccionada(aula);
        } else {
            setAulaSeleccionada(null);
        }
    }, [formData.aulaId, aulas]);

    const validarFormulario = () => {
        const nuevosErrores = {};

        if (!formData.aulaId) {
            nuevosErrores.aulaId = 'Debe seleccionar un aula';
        }

        if (!formData.fechaInicio) {
            nuevosErrores.fechaInicio = 'La fecha de inicio es requerida';
        }

        if (!formData.fechaFin) {
            nuevosErrores.fechaFin = 'La fecha de fin es requerida';
        }

        if (formData.fechaInicio && formData.fechaFin) {
            const inicio = new Date(formData.fechaInicio);
            const fin = new Date(formData.fechaFin);
            
            if (inicio >= fin) {
                nuevosErrores.fechaFin = 'La fecha de fin debe ser posterior a la fecha de inicio';
            }
            
            const ahora = new Date();
            if (inicio < ahora) {
                nuevosErrores.fechaInicio = 'La fecha de inicio no puede ser en el pasado';
            }
        }

        if (!formData.cantidadPersonas) {
            nuevosErrores.cantidadPersonas = 'La cantidad de personas es requerida';
        } else if (formData.cantidadPersonas < 1) {
            nuevosErrores.cantidadPersonas = 'Debe haber al menos 1 persona';
        } else if (aulaSeleccionada && formData.cantidadPersonas > aulaSeleccionada.capacidad) {
            nuevosErrores.cantidadPersonas = `La capacidad máxima del aula es de ${aulaSeleccionada.capacidad} personas`;
        }

        if (!formData.motivo) {
            nuevosErrores.motivo = 'El motivo de la reserva es requerido';
        } else if (formData.motivo.length < 5) {
            nuevosErrores.motivo = 'El motivo debe tener al menos 5 caracteres';
        }

        setErrors(nuevosErrores);
        return Object.keys(nuevosErrores).length === 0;
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));

        // Limpiar error del campo específico
        if (errors[name]) {
            setErrors(prev => {
                const { [name]: _, ...rest } = prev;
                return rest;
            });
        }
    };

    const resetForm = () => {
        setFormData({
            aulaId: '',
            fechaInicio: '',
            fechaFin: '',
            cantidadPersonas: '',
            motivo: '',
            observaciones: ''
        });
        setErrors({});
        setAulaSeleccionada(null);
    };

    return {
        formData,
        errors,
        aulaSeleccionada,
        handleChange,
        validarFormulario,
        resetForm
    };
};