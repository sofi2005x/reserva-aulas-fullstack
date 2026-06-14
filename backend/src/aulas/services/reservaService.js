const { Op } = require('sequelize');
const AppError = require('../../core/utils/AppError');


// Definimos las operaciones que se pueden realizar con reservas -> CRUD.
const Reserva = require('../models/Reserva');
const Usuario = require('../../auth/models/Usuario');
const Aula = require('../models/Aula');

// Importa el servicio de aula para validar la capacidad y estado del aula al crear una reserva.
const AulaService = require('./aulaServices'); 
const HistorialService = require('./historialReservaService'); 
const UserService = require('./../../auth/services/userServices');

class ReservaService {

    /**
     * OBTENER TODAS LAS RESERVAS
     * Incluye datos básicos del usuario
     */
    static async getAll(filters = {}) {
        const where = {};
        
        // Filtros opcionales
        if (filters.estado) where.estado = filters.estado;
        if (filters.aulaId) where.aulaId = filters.aulaId;
        if (filters.fecha) {
            const fechaInicio = new Date(filters.fecha);
            const fechaFin = new Date(filters.fecha);
            fechaFin.setDate(fechaFin.getDate() + 1);
            where.fechaInicio = { [Op.between]: [fechaInicio, fechaFin] };
        }

        // BÚSQUEDA TEXTO (OR - cualquiera de las condiciones)
        // Opción 1: Usando [Op.or]
        if (filters.search) {
            where[Op.or] = [
                { observaciones: { [Op.like]: `%${filters.search}%` } },
                { motivo: { [Op.like]: `%${filters.search}%` } },
            ];
        }
        
        // Opción 2: Si quieres búsqueda en múltiples campos incluyendo relaciones
        if (filters.searchAdvanced) {
            where[Op.or] = [
                { observaciones: { [Op.like]: `%${filters.searchAdvanced}%` } },
                { motivo: { [Op.like]: `%${filters.searchAdvanced}%` } },
            ];
        }
        
        // Paginación
        const page = parseInt(filters.page) || 1;
        const limit = parseInt(filters.limit) || 10;
        const offset = (page - 1) * limit;
        
        // Ordenamiento
        const sortBy = filters.sortBy || 'fechaInicio';
        const order = filters.order || 'DESC';
        
        const reservas = await Reserva.findAll({
            where,
            include: [
                {
                    model: Usuario,
                    as: 'usuario',
                    attributes: ['id', 'activo']
                },
                {
                    model: Aula,
                    as: 'aula',
                    attributes: ['id', 'nombre', 'ubicacion', 'capacidad']
                }
            ],
            order: [[sortBy, order]],
            limit,
            offset
        });
        
        const totalItems = await Reserva.count({ where });
        
        return {
            success: true,
            data: reservas,
            cantidad: reservas.length,
            page,
            totalPages: Math.ceil(totalItems / limit),
            totalItems
        };
    }

    // Read: busca una reserva puntual por su id.
    static async getById(id) {
        if (!id) {
            throw new AppError('ID no proporcionado', 400);
        }

        // obtener reserva con sus datos y relacion con aula
        // no se trae la relacion de usuario, ya que eso lo delegamos al servicio de usuario
        // porque se necesitan traer mas datos previamente
        const reserva = await Reserva.findByPk(id, {
            include: [
                {
                    model: Aula,
                    as: 'aula',
                    attributes: ['id', 'nombre', 'ubicacion', 'capacidad']
                }
            ]
        });

        if (!reserva) {
            throw new AppError('Reserva no encontrada', 404);
        }

        // 2. Obtener datos del usuario desde Keycloak usando su ID
        const usuarioData = await UserService.getUserById(reserva.usuarioId);

        // 3. Formatear respuesta combinando datos locales + Keycloak
        return {
            success: true,
            data: {
                id: reserva.id,
                aula: reserva.aula,        // formatea automatico
                fechaInicio: reserva.fechaInicio,
                fechaFin: reserva.fechaFin,
                estado: reserva.estado,
                observaciones: reserva.observaciones,
                createdAt: reserva.createdAt,
                updatedAt: reserva.updatedAt,
                // Datos del usuario desde Keycloak
                usuario: {
                    id: usuarioData.id,
                    username: usuarioData.username,
                    email: usuarioData.email,
                    firstName: usuarioData.firstName,
                    lastName: usuarioData.lastName,
                    enabled: usuarioData.enabled,            // revisar
                    roles: usuarioData.roles,
                    activo: usuarioData.activo,
                }
            }
        };
    }


    /**
     * ================================================================
     * CREATE - Crear nueva reserva
     * ================================================================
     */
    static async create(data) {
        const { aulaId, usuarioId, motivo, fechaInicio, fechaFin, cantidadPersonas, observaciones } = data;
        
        // stupids checks
        if (!usuarioId) throw new AppError('Token No Autenticado', 401);
        if (!aulaId) throw new AppError('Debe incluir el Aula en la petición', 400);
        if (!motivo) throw new AppError('Debe incluir un motivo para la Reserva', 400);

        // 1. Validar aula
        const aula = await AulaService.validateExistence(aulaId);
        await AulaService.validateActive(aula);
        await AulaService.validateCapacity(aula, cantidadPersonas);
        
        // 2. Validar fechas
        const { inicio, fin } = this.validarFechas(fechaInicio, fechaFin);
        
        // 3. Validar horario laboral
        this.validarHorarioLaboral(fechaInicio, fechaFin);
        
        // 4. Validar superposición con otras reservas
        await this.validarSuperposicion(aulaId, inicio, fin);
        
        // 5. Crear reserva
        const reserva = await Reserva.create({
            aulaId,
            usuarioId,
            fechaInicio,
            fechaFin,
            cantidadPersonas,
            observaciones,
            motivo,
            estado: 'pendiente'
        });
 
        if (!reserva) throw new AppError('error al crear reserva', 500);
        
        // 6. Registrar historial de creación
        await HistorialService.registrarCreacion(reserva.id, usuarioId);
        
        return {
            success: true,
            message: 'Reserva creada exitosamente',
            data: reserva
        };
    }
    
    /**
     * ================================================================
     * UPDATE - Actualizar reserva existente
     * ================================================================
     */
    static async update(id, data, usuarioId, usuarioRoles) {
        // 1. Validar que la reserva existe
        const reserva = await this.validarExistencia(id);
        
        // 2. Validar permisos
        const esAdmin = usuarioRoles.includes('admin');
        const esPropietario = reserva.usuarioId === usuarioId;
        
        if (!esPropietario && !esAdmin) {
            throw new AppError('No tienes permisos para modificar esta reserva', 403);
        }
        
        // 3. Validar que la reserva se pueda modificar (no cancelada/rechazada)
        this.validarEstadoModificable(reserva.estado);
        
        // 4. Si se cambia el estado, validar transición
        if (data.estado && data.estado !== reserva.estado) {
            this.validarTransicionEstado(reserva.estado, data.estado);
        }
        
        // 5. Validar cantidad de personas si se modifica o viene en data
        const nuevaCantidad = data.cantidadPersonas || reserva.cantidadPersonas;
        const aula = await AulaService.validateExistence(reserva.aulaId);
        await AulaService.validateCapacity(aula, nuevaCantidad);
        
        // 6. Validar fechas si se modifican
        let inicio, fin;
        const nuevaFechaInicio = data.fechaInicio || reserva.fechaInicio;
        const nuevaFechaFin = data.fechaFin || reserva.fechaFin;
        
        if (data.fechaInicio || data.fechaFin) {
            const validacion = this.validarFechas(nuevaFechaInicio, nuevaFechaFin);
            inicio = validacion.inicio;
            fin = validacion.fin;
            
            // Validar horario laboral
            this.validarHorarioLaboral(nuevaFechaInicio, nuevaFechaFin);
            
            // Validar superposición (excluyendo la propia reserva)
            await this.validarSuperposicion(reserva.aulaId, inicio, fin, id);
        }
        
        // 7. Guardar valores anteriores para historial
        const valoresAnteriores = {
            fechaInicio: reserva.fechaInicio,
            fechaFin: reserva.fechaFin,
            cantidadPersonas: reserva.cantidadPersonas,
            observaciones: reserva.observaciones
        };
        
        // 8. Actualizar reserva
        await reserva.update(data);
        
        // 9. Registrar historial de edición
        await HistorialService.registrarEdicion(reserva.id, usuarioId, {
            anteriores: valoresAnteriores,
            nuevos: {
                fechaInicio: reserva.fechaInicio,
                fechaFin: reserva.fechaFin,
                cantidadPersonas: reserva.cantidadPersonas,
                observaciones: reserva.observaciones
            }
        });
        
        return {
            success: true,
            message: 'Reserva actualizada exitosamente',
            data: reserva
        };
    }


    /**
     * ================================================================
     * VALIDACIONES COMUNES (reutilizables)
     * ================================================================
     */
    
    /**
     * Validar que la reserva existe
     */
    static async validarExistencia(id) {
        const reserva = await Reserva.findByPk(id);
        if (!reserva) {
            throw new AppError('Reserva no encontrada', 404);
        }
        return reserva;
    }
    
    /**
     * Validar fechas (fechaFin > fechaInicio)
     */
    static validarFechas(fechaInicio, fechaFin) {
        if (!fechaInicio || !fechaFin) {
            throw new AppError('Las fechas de inicio y fin son requeridas', 400);
        }
        
        const inicio = new Date(fechaInicio);
        const fin = new Date(fechaFin);
        
        if (fin <= inicio) {
            throw new AppError('La fecha de fin debe ser posterior a la fecha de inicio', 400);
        }
        
        return { inicio, fin };
    }
    
    /**
     * Validar horario laboral (08:00 - 22:00)
     * 
     * Reglas:
     * - La hora de inicio puede ser 08:00 inclusive
     * - La hora de fin puede ser 22:00 inclusive
     * - No se permiten reservas antes de las 08:00
     * - No se permiten reservas después de las 22:00
     */
    static validarHorarioLaboral(fechaInicio, fechaFin) {
        // Trabajar con UTC para evitar problemas de zona horaria
        const inicio = new Date(fechaInicio);
        const fin = new Date(fechaFin);
        
        const horaInicio = inicio.getHours();
        const minutosInicio = inicio.getMinutes();
        
        const horaFin = fin.getHours();
        const minutosFin = fin.getMinutes();
        
        // console.log('DEBUG - Horario UTC:', { horaInicio, minutosInicio, horaFin, minutosFin });

        // Validar hora de inicio: no puede ser antes de las 08:00
        if (horaInicio < 8) {
            throw new AppError('Las reservas no pueden comenzar antes de las 08:00', 400);
        }
        
        // Validar hora de inicio: no puede ser después de las 22:00
        if (horaInicio > 22) {
            throw new AppError('Las reservas no pueden comenzar después de las 22:00', 400);
        }
        
        // Validar hora de inicio exacta a las 22:00 (no permitido empezar a las 22:00)
        if (horaInicio === 22 && minutosInicio > 0) {
            throw new AppError('Las reservas no pueden comenzar después de las 22:00', 400);
        }
        
        // Validar hora de fin: no puede ser después de las 22:00
        if (horaFin > 22) {
            throw new AppError('Las reservas no pueden terminar después de las 22:00', 400);
        }
        
        // Validar hora de fin a las 22:00 inclusive es permitido
        if (horaFin === 22 && minutosFin > 0) {
            throw new AppError('Las reservas deben terminar como máximo a las 22:00', 400);
        }
    }
    
    /**
     * Validar superposición con otras reservas
     * @param {number} aulaId - ID del aula
     * @param {Date} inicio - Fecha/hora de inicio
     * @param {Date} fin - Fecha/hora de fin
     * @param {number|null} reservaIdExcluir - ID de reserva a excluir (para update)
     */
    static async validarSuperposicion(aulaId, inicio, fin, reservaIdExcluir = null) {
        const whereClause = {
            aulaId: aulaId,
            estado: ['pendiente', 'aprobada'],
            [Op.and]: [
                { fechaInicio: { [Op.lt]: fin } },      // La existente empieza antes que termine la nueva
                { fechaFin: { [Op.gt]: inicio } }       // La existente termina después que empieza la nueva
            ]
        };
        
        // Si estamos editando, excluir la propia reserva
        if (reservaIdExcluir) {
            whereClause.id = { [Op.ne]: reservaIdExcluir };
        }
        
        const reservasConflictivas = await Reserva.findAll({ where: whereClause });
        
        if (reservasConflictivas.length > 0) {
            throw new AppError('Ya existe una reserva pendiente o aprobada en el mismo horario para este aula', 409);
        }
    }
    
    /**
     * Validar que la reserva se pueda modificar (no cancelada/rechazada)
     */
    static validarEstadoModificable(estadoActual) {
        const estadosNoModificables = ['cancelada', 'rechazada'];
        if (estadosNoModificables.includes(estadoActual)) {
            throw new AppError(`No se puede modificar una reserva en estado "${estadoActual}". Solo se pueden modificar reservas pendientes o aprobadas.`, 400);
        }
    }
    
    /**
     * Validar transición de estado permitida
     */
    static validarTransicionEstado(estadoActual, nuevoEstado) {
        const transicionesPermitidas = {
            'pendiente': ['aprobada', 'rechazada', 'cancelada'],
            'aprobada': ['cancelada'],
            'rechazada': [],
            'cancelada': []
        };
        
        const permitidos = transicionesPermitidas[estadoActual];
        
        if (!permitidos.includes(nuevoEstado)) {
            throw new AppError(`No se puede cambiar de estado "${estadoActual}" a "${nuevoEstado}". Transición no permitida.`, 400);
        }
    }



    // Delete: elimina una reserva existente.
    static async delete(id) {
        if (!id) {
            throw new AppError('ID no proporcionado', 400);
        }
        const reserva = await Reserva.findByPk(id);

        if (!reserva) {
            throw new AppError('Reserva no encontrada', 404);
        }

        await reserva.destroy();

        return { success: true, message: 'Reserva eliminada' };
    }


    /**
     * ================================================================
     * CANCELAR RESERVA (borrado lógico)
     * ================================================================
     * 
     * Cambia el estado de la reserva a "cancelada" sin eliminarla físicamente.
     * 
     * @param {number|string} id - ID de la reserva a cancelar
     * @param {string} usuarioId - ID del usuario que realiza la acción (req.user.id)
     * @param {string[]} usuarioRoles - Array de roles del usuario (req.user.roles)
     * 
     * @returns {Promise<Object>} - Resultado de la operación
     * 
     * ================================================================
     */
    static async cancelar(id, usuarioId, usuarioRoles) {
        try {
            // 1. Buscar la reserva
            const reserva = await Reserva.findByPk(id);
            
            if (!reserva) {
                throw new AppError('Reserva no encontrada', 404);
            }

            // 2. Verificar permisos
            const esAdmin = usuarioRoles.includes('admin');
            const esPropietario = reserva.usuarioId === usuarioId;
            
            if (!esPropietario && !esAdmin) {
                throw new AppError(`No tienes permisos para cancelar esta reserva. Solo el propietario o un administrador pueden hacerlo.`, 403);
            }

            // 3. Verificar que la reserva se pueda cancelar
            if (reserva.estado !== 'pendiente' && reserva.estado !== 'aprobada') {
                throw new AppError(`No se puede cancelar una reserva en estado "${reserva.estado}". Solo se pueden cancelar reservas pendientes o aprobadas.`, 400);
            }

            // 4. Guardar estado anterior
            const estadoAnterior = reserva.estado;

            // 5. Actualizar estado
            await reserva.update({ estado: 'cancelada' });

            // 6. Registrar historial (usando HistorialService)
            const historial = await HistorialService.registrarCancelacion(
                reserva.id,
                usuarioId,
                estadoAnterior
            );

            return {
                success: true,
                message: 'Reserva cancelada exitosamente',
                dataReserva: reserva,
                dataHistorial: historial
            };
        } catch (error) {
            if (error instanceof AppError) throw error;
            throw new AppError(`Error al cancelar reserva: ${error.message}`, 500);
        }
    }

    /**
     * ================================================================
     * APROBAR RESERVA
     * ================================================================
     * 
     * Cambia el estado de la reserva a "aprobada".
     * 
     * @param {number|string} id - ID de la reserva a aprobar
     * @param {string} usuarioId - ID del admin que aprueba
     * @param {string[]} usuarioRoles - Roles del usuario autenticado
     * 
     * @returns {Promise<Object>} - Resultado de la operación
     * 
     * ================================================================
     */
    static async aprobar(id, usuarioId, usuarioRoles) {
        try {
            // 1. Buscar la reserva
            const reserva = await Reserva.findByPk(id);
            
            if (!reserva) {
                throw new AppError('Reserva no encontrada', 404);
            }
            
            // 3. Verificar que la reserva se pueda aprobar
            if (reserva.estado !== 'pendiente') {
                throw new AppError(`No se puede aprobar una reserva en estado "${reserva.estado}". Solo se pueden aprobar reservas pendientes.`, 400);
            }
            
            // 4. Guardar estado anterior
            const estadoAnterior = reserva.estado;
            
            // 5. Actualizar estado
            await reserva.update({ estado: 'aprobada' });
            
            // 6. Registrar historial
            const historial = await HistorialService.registrarAprobacion(
                reserva.id,
                usuarioId,
                estadoAnterior
            );
            
            return {
                success: true,
                message: 'Reserva aprobada exitosamente',
                dataReserva: reserva,
                dataHistorial: historial
            };
        } catch (error) {
            if (error instanceof AppError) throw error;
            throw new AppError(`Error al aprobar reserva: ${error.message}`, 500);
        }
    }

    /**
     * ================================================================
     * RECHAZAR RESERVA
     * ================================================================
     * 
     * Cambia el estado de la reserva a "rechazada".
     * 
     * @param {number|string} id - ID de la reserva a rechazar
     * @param {string} usuarioId - ID del admin que rechaza
     * @param {string[]} usuarioRoles - Roles del usuario autenticado
     * @param {string} motivo - Motivo del rechazo (opcional)
     * 
     * @returns {Promise<Object>} - Resultado de la operación
     * 
     * ================================================================
     */
    static async rechazar(id, usuarioId, usuarioRoles, motivo = null) {
        try {
            // 1. Buscar la reserva
            const reserva = await Reserva.findByPk(id);
            
            if (!reserva) {
                throw new AppError('Reserva no encontrada', 404);
            }
            
            // 3. Verificar que la reserva se pueda rechazar
            if (reserva.estado !== 'pendiente') {
                throw new AppError(`No se puede rechazar una reserva en estado "${reserva.estado}". Solo se pueden rechazar reservas pendientes.`, 400);
            }
            
            // 4. Guardar estado anterior
            const estadoAnterior = reserva.estado;
            
            // 5. Actualizar estado
            await reserva.update({ estado: 'rechazada' });
            
            // 6. Registrar historial
            const historial = await HistorialService.registrarRechazo(
                reserva.id,
                usuarioId,
                estadoAnterior,
                motivo
            );
            
            return {
                success: true,
                message: 'Reserva rechazada exitosamente',
                dataReserva: reserva,
                dataHistorial: historial
            };
        } catch (error) {
            if (error instanceof AppError) throw error;
            throw new AppError(`Error al rechazar reserva: ${error.message}`, 500);
        }
    }
}

module.exports = ReservaService;


/* 
// Create: crea una nueva reserva en la base de datos con validaciones completas.
    static async create(data) {
        const { aulaId, usuarioId, fechaInicio, fechaFin, estado = 'pendiente', observaciones, cantidadPersonas } = data;
        
        // 1. Validar que el aula existe
        const aula = await AulaService.validateExistence(aulaId);
        
        // 2. Validar que la cantidad de personas no exceda la capacidad del aula
        if (!cantidadPersonas) {
            throw new AppError('La cantidad de personas es requerida', 400);
        }
        await AulaService.validateCapacity(aula, cantidadPersonas);
        
        // 3. Validar que el aula está activa
        await AulaService.validateActive(aula);
        
        // 4. Validar fechas (fechaFin debe ser posterior a fechaInicio)
        if (!fechaInicio || !fechaFin) {
            throw new AppError('Las fechas de inicio y fin son requeridas', 400);
        }

        const inicio = new Date(fechaInicio);
        const fin = new Date(fechaFin);
        
        if (fin <= inicio) {
            throw new AppError('La fecha de fin debe ser posterior a la fecha de inicio', 400);
        }
        
        // 5. Validar que la reserva está dentro del horario laborable del aula
        await AulaService.validateWorkingHours(aula, fechaInicio, fechaFin);
        
        // 6. Validar que no exista otra reserva pendiente o aprobada que se superponga
        // Regla de negocio: No hay superposición si una termina exactamente cuando otra empieza
        // Hay superposición cuando: inicio_nueva < fin_existente Y fin_nueva > inicio_existente
        const reservasConflictivas = await Reserva.findAll({
            where: {
                aulaId: aulaId,
                estado: ['pendiente', 'aprobada'], // Solo reservas pendientes o aprobadas
                [Op.and]: [
                    {
                        fechaInicio: { [Op.lt]: fin } // La reserva existente empieza antes de que termine la nueva
                    },
                    {
                        fechaFin: { [Op.gt]: inicio } // La reserva existente termina después de que empieza la nueva
                    }
                ]
            }
        });
        
        if (reservasConflictivas.length > 0) {
            throw new AppError('Ya existe una reserva pendiente o aprobada en el mismo horario para este aula', 409);
        }
        
        // 6. Crear la reserva si todas las validaciones pasan
        const reserva = await Reserva.create(data);
        return { success: true, data: reserva };
    }

    // Update: modifica una reserva existente.
    static async update(id, data) {
        if (!id) {
            throw new AppError('ID no proporcionado', 400);
        }

        if (!data || Object.keys(data).length === 0) {
            throw new AppError('No se proporcionaron datos para actualizar', 400);
        }

        const reserva = await Reserva.findByPk(id);

       if (!reserva) {
            throw new AppError('Reserva no encontrada', 404);
        }
        
        if (!cantidadPersonas) {
            throw new AppError('La cantidad de personas es requerida', 400);
        }

        await AulaService.validateCapacity(aula, cantidadPersonas);
    
        // 3. Validar que el aula está activa
        await AulaService.validateActive(aula);

        //Validar que no se puedan actualizar reservas canceladas o finalizadas
        if (data.estado && ["cancelada", "finalizada"].includes(data.estado)) {
            // No se pueden actualizar reservas que ya están canceladas o finalizadas
            throw new AppError('No se pueden actualizar reservas que ya están canceladas o finalizadas', 400);
        }

        //Validar que las fechas sean correctas
        if (data.fechaInicio && data.fechaFin) {
            const inicio = new Date(data.fechaInicio);
            const fin = new Date(data.fechaFin);

            if (fin <= inicio) {
                throw new AppError('La fecha de inicio debe ser anterior a la fecha de fin', 400);
            }
        }

        await reserva.update(data);
        return { success: true, data: reserva };
    }
*/