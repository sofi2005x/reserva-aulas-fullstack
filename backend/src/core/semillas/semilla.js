const Usuario = require('../../auth/models/Usuario');
const Aula = require('../../aulas/models/aula');
const Reserva = require('../../aulas/models/Reserva');
const HistorialReserva = require('../../aulas/models/HistorialReserva');
const sequelize = require('../config/db');


// Lista de usuarios FIJOS que ya existen en Keycloak
// Datos de prueba estáticos para el historial (funciona incluso sin datos existentes)
const USER_NORMAL_ID = '08bcf2f2-6cc4-4036-b436-c0b71e40818a' // ID del usuario normal en Keycloak
const USER_ADMIN_ID = '3513b931-bff3-4190-8781-c242c30314e2'  // ID del usuario admin en Keycloak
const usuariosKeycloakExistentes = [
    { id: USER_NORMAL_ID, activo: true },  // user_dos_uno
    { id: USER_ADMIN_ID, activo: true }   // admin_dos_uno
];

/**
 * Sincroniza usuarios de Keycloak con nuestra BD local
 * 
 * Esta función NO crea usuarios en Keycloak, solo registra localmente
 * los IDs de usuarios que ya existen en Keycloak para poder gestionar
 * su estado local (activo/inactivo).
 */
async function syncUsuariosExistentes() {
    try {
        // PASO 1: Verificar cuántos usuarios ya tenemos localmente
        const countLocal = await Usuario.count();

        if (countLocal > 0) return;

        // PASO 2: Insertar los usuarios locales (solo IDs de Keycloak)
        const usuariosInsertados = await Usuario.bulkCreate(usuariosKeycloakExistentes, {
            validate: true,
            ignoreDuplicates: true  // Ignorar si ya existen
        });

        console.log(`✅ ${usuariosInsertados.length} usuarios sincronizados desde Keycloak:`);
        usuariosInsertados.forEach(u => {
            console.log(`   - ID: ${u.id} | Activo: ${u.activo}`);
        });

        return {
            success: true,
            count: usuariosInsertados.length,
            message: 'Usuarios sincronizados correctamente',
            users: usuariosInsertados
        };

    } catch (error) {
        console.error('❌ Error sincronizando usuarios:', error.message);
        return {
            success: false,
            error: error.message,
            message: 'Error al sincronizar usuarios'
        };
    }
}




// Datos fijos de 10 aulas
const aulasData = [
    {
        nombre: 'Aula 101',
        ubicacion: 'Edificio Principal, 1er piso',
        capacidad: 30,
        recursos: 'Proyector, Pizarra blanca, Mesas, Sillas, Aire acondicionado',
        activa: true,
        imagenUrl: 'https://images.pexels.com/photos/5869263/pexels-photo-5869263.jpeg'
    },
    {
        nombre: 'Aula 102',
        ubicacion: 'Edificio Principal, 1er piso',
        capacidad: 25,
        recursos: 'Televisor, Pizarra digital, Sillas ergonómicas',
        activa: true,
        imagenUrl: 'https://images.pexels.com/photos/37468233/pexels-photo-37468233.jpeg'
    },
    {
        nombre: 'Laboratorio de Computación',
        ubicacion: 'Edificio de Ciencias, 2do piso',
        capacidad: 20,
        recursos: 'Computadoras, Proyector, Pizarra blanca, Internet alta velocidad',
        activa: true,
        imagenUrl: 'https://images.pexels.com/photos/18471488/pexels-photo-18471488.jpeg'
    },
    {
        nombre: 'Sala de Conferencias A',
        ubicacion: 'Edificio Administrativo, 3er piso',
        capacidad: 50,
        recursos: 'Proyector 4K, Sistema de sonido, Micrófonos, Pizarra interactiva',
        activa: true,
        imagenUrl: 'https://images.pexels.com/photos/7988241/pexels-photo-7988241.jpeg'
    },
    {
        nombre: 'Auditorio Principal',
        ubicacion: 'Centro de Convenciones',
        capacidad: 200,
        recursos: 'Escenario, Proyector gigante, Sistema de sonido profesional, Iluminación',
        activa: true,
        imagenUrl: 'https://images.pexels.com/photos/5552640/pexels-photo-5552640.jpeg'
    },
    {
        nombre: 'Aula Magna',
        ubicacion: 'Edificio Principal, Planta baja',
        capacidad: 150,
        recursos: 'Proyector, Sistema de sonido, Aire acondicionado central',
        activa: false,
        imagenUrl: 'https://images.pexels.com/photos/36900080/pexels-photo-36900080.jpeg'
    },
    {
        nombre: 'Aula 201',
        ubicacion: 'Edificio Principal, 2do piso',
        capacidad: 35,
        recursos: 'Proyector, Pizarra blanca, Mesas, Sillas, Ventilación',
        activa: true,
        imagenUrl: 'https://images.pexels.com/photos/30105084/pexels-photo-30105084.jpeg'
    },
    {
        nombre: 'Aula 202',
        ubicacion: 'Edificio Principal, 2do piso',
        capacidad: 35,
        recursos: 'Proyector, Pizarra blanca, Mesas, Sillas, Aire acondicionado',
        activa: true,
        imagenUrl: 'https://images.pexels.com/photos/19199263/pexels-photo-19199263.jpeg'
    },
    {
        nombre: 'Laboratorio de Química',
        ubicacion: 'Edificio de Ciencias, 1er piso',
        capacidad: 24,
        recursos: 'Mesas de laboratorio, Campanas extractoras, Material de vidrio, Equipo de seguridad',
        activa: true,
        imagenUrl: 'https://images.pexels.com/photos/18471527/pexels-photo-18471527.jpeg'
    },
    {
        nombre: 'Sala de Reuniones B',
        ubicacion: 'Edificio Ejecutivo, Planta baja',
        capacidad: 12,
        recursos: 'Televisor 55, Pizarra blanca, Equipo Zoom, Cafetera',
        activa: true,
        imagenUrl: 'https://images.pexels.com/photos/7648467/pexels-photo-7648467.jpeg'
    }
];

async function seedAulas(force = false) {
    try {
        const count = await Aula.count();

        if (count > 0 && !force) {
            console.log(`⚠️ Ya existen ${count} aulas en la base de datos.`);
            console.log('   Usa force=true para sobrescribir.');
            return { success: false, message: 'Ya existen datos' };
        }

        if (force && count > 0) {
            await Aula.destroy({ where: {}, truncate: true });
            console.log('🗑️ Aulas existentes eliminadas');
        }

        await Aula.bulkCreate(aulasData);
        console.log(`✅ ${aulasData.length} aulas insertadas correctamente`);

        const aulasActivas = aulasData.filter(a => a.activa).length;
        const aulasInactivas = aulasData.filter(a => !a.activa).length;

        console.log('\n📊 Resumen de aulas insertadas:');
        console.log(`   - Activas: ${aulasActivas}`);
        console.log(`   - Inactivas: ${aulasInactivas}`);
        console.log(`   - Capacidad total: ${aulasData.reduce((sum, a) => sum + a.capacidad, 0)} estudiantes`);

        return { success: true, count: aulasData.length };

    } catch (error) {
        console.error('❌ Error al insertar aulas:', error.message);
        return { success: false, error: error.message };
    }
}




// IDs de aulas (según seed de aulas: 1 al 10)
const AULA_101 = 1;
const AULA_102 = 2;
const LAB_COMPUTACION = 3;
const SALA_CONFERENCIAS = 4;
const SALA_REUNIONES = 5;
const AUDITORIO = 6;
const AULA_MAGNA = 7;
const AULA_201 = 8;
const AULA_202 = 9;
const LAB_QUIMICA = 10;

// Función para crear fechas relativas
const fecha = (diasDelta, hora, minutos = 0) => {
    const fecha = new Date();
    fecha.setDate(fecha.getDate() + diasDelta);
    fecha.setHours(hora, minutos, 0, 0);
    return fecha;
};

// Datos fijos de reservas con motivo y cantidadPersonas
const reservasData = [
    // RESERVAS FUTURAS
    {
        aulaId: AULA_101,
        usuarioId: USER_NORMAL_ID,
        estado: 'aprobada',
        fechaInicio: fecha(1, 9, 0),
        fechaFin: fecha(1, 11, 0),
        cantidadPersonas: 25,
        motivo: 'Clase de programación avanzada',
        observaciones: 'Se necesita proyector'
    },
    {
        aulaId: LAB_COMPUTACION,
        usuarioId: USER_NORMAL_ID,
        estado: 'aprobada',
        fechaInicio: fecha(1, 14, 0),
        fechaFin: fecha(1, 16, 0),
        cantidadPersonas: 18,
        motivo: 'Práctica de base de datos',
        observaciones: null
    },
    {
        aulaId: SALA_CONFERENCIAS,
        usuarioId: USER_ADMIN_ID,
        estado: 'pendiente',
        fechaInicio: fecha(2, 10, 0),
        fechaFin: fecha(2, 12, 0),
        cantidadPersonas: 40,
        motivo: 'Presentación de proyecto final',
        observaciones: 'Micrófono inalámbrico'
    },
    {
        aulaId: AUDITORIO,
        usuarioId: USER_NORMAL_ID,
        estado: 'pendiente',
        fechaInicio: fecha(3, 15, 0),
        fechaFin: fecha(3, 18, 0),
        cantidadPersonas: 120,
        motivo: 'Conferencia de tecnología',
        observaciones: null
    },
    {
        aulaId: SALA_REUNIONES,
        usuarioId: USER_ADMIN_ID,
        estado: 'pendiente',
        fechaInicio: fecha(2, 16, 0),
        fechaFin: fecha(2, 17, 30),
        cantidadPersonas: 8,
        motivo: 'Reunión de equipo',
        observaciones: null
    },
    {
        aulaId: AULA_201,
        usuarioId: USER_NORMAL_ID,
        estado: 'aprobada',
        fechaInicio: fecha(4, 8, 0),
        fechaFin: fecha(4, 10, 0),
        cantidadPersonas: 30,
        motivo: 'Clase de matemáticas',
        observaciones: 'Examen parcial'
    },

    // RESERVAS CANCELADAS
    {
        aulaId: AULA_102,
        usuarioId: USER_NORMAL_ID,
        estado: 'cancelada',
        fechaInicio: fecha(-1, 8, 0),
        fechaFin: fecha(-1, 10, 0),
        cantidadPersonas: 20,
        motivo: 'Taller de diseño',
        observaciones: 'Cancelada por falta de alumnos'
    },
    {
        aulaId: AULA_202,
        usuarioId: USER_ADMIN_ID,
        estado: 'cancelada',
        fechaInicio: fecha(-2, 14, 0),
        fechaFin: fecha(-2, 16, 0),
        cantidadPersonas: 25,
        motivo: 'Capacitación docente',
        observaciones: null
    },

    // RESERVAS RECHAZADAS
    {
        aulaId: LAB_QUIMICA,
        usuarioId: USER_NORMAL_ID,
        estado: 'rechazada',
        fechaInicio: fecha(-2, 9, 0),
        fechaFin: fecha(-2, 11, 0),
        cantidadPersonas: 20,
        motivo: 'Práctica de laboratorio',
        observaciones: null
    },
    {
        aulaId: AULA_MAGNA,
        usuarioId: USER_ADMIN_ID,
        estado: 'rechazada',
        fechaInicio: fecha(-3, 10, 0),
        fechaFin: fecha(-3, 12, 0),
        cantidadPersonas: 100,
        motivo: 'Asamblea universitaria',
        observaciones: 'Aula en mantenimiento'
    },

    // RESERVAS FINALIZADAS
    {
        aulaId: SALA_CONFERENCIAS,
        usuarioId: USER_NORMAL_ID,
        estado: 'aprobada',
        fechaInicio: fecha(-4, 9, 0),
        fechaFin: fecha(-4, 11, 0),
        cantidadPersonas: 35,
        motivo: 'Defensa de tesis',
        observaciones: null
    },
    {
        aulaId: LAB_COMPUTACION,
        usuarioId: USER_ADMIN_ID,
        estado: 'aprobada',
        fechaInicio: fecha(-5, 14, 0),
        fechaFin: fecha(-5, 16, 0),
        cantidadPersonas: 15,
        motivo: 'Curso de programación',
        observaciones: null
    }
];

async function seedReservas(force = false) {
    try {
        // Verificar si ya hay reservas
        const count = await Reserva.count();

        if (count > 0 && !force) {
            console.log(`⚠️ Ya existen ${count} reservas en la base de datos.`);
            console.log('   Usa force=true para sobrescribir.');
            return { success: false, message: 'Ya existen datos' };
        }

        // Limpiar si force es true
        if (force && count > 0) {
            await Reserva.destroy({ where: {}, truncate: true });
            console.log('🗑️ Reservas existentes eliminadas');
        }

        // Insertar reservas
        await Reserva.bulkCreate(reservasData);
        console.log(`✅ ${reservasData.length} reservas insertadas correctamente`);

        // Mostrar resumen
        const reservasPorEstado = reservasData.reduce((acc, r) => {
            acc[r.estado] = (acc[r.estado] || 0) + 1;
            return acc;
        }, {});

        console.log('\n📊 Resumen de reservas insertadas:');
        console.log(`   📝 pendiente: ${reservasPorEstado.pendiente || 0}`);
        console.log(`   ✅ aprobada: ${reservasPorEstado.aprobada || 0}`);
        console.log(`   ❌ rechazada: ${reservasPorEstado.rechazada || 0}`);
        console.log(`   🗑️ cancelada: ${reservasPorEstado.cancelada || 0}`);

        return { success: true, count: reservasData.length };

    } catch (error) {
        console.error('❌ Error al insertar reservas:', error.message);
        return { success: false, error: error.message };
    }
}




const historialData = [
    // ========================================
    // RESERVA 1: creacion → aprobacion (2 historiales)
    // ========================================
    { reservaId: 1, usuarioId: USER_NORMAL_ID, accion: 'creacion', fechaHora: new Date('2026-06-10T09:00:00'), valorAnterior: null, valorNuevo: 'pendiente' },
    { reservaId: 1, usuarioId: USER_ADMIN_ID, accion: 'aprobacion', fechaHora: new Date('2026-06-10T10:30:00'), valorAnterior: 'pendiente', valorNuevo: 'aprobada' },

    // ========================================
    // RESERVA 2: creacion → cancelacion (2 historiales)
    // ========================================
    { reservaId: 2, usuarioId: USER_NORMAL_ID, accion: 'creacion', fechaHora: new Date('2026-06-09T14:00:00'), valorAnterior: null, valorNuevo: 'pendiente' },
    { reservaId: 2, usuarioId: USER_NORMAL_ID, accion: 'cancelacion', fechaHora: new Date('2026-06-09T15:00:00'), valorAnterior: 'pendiente', valorNuevo: 'cancelada' },

    // ========================================
    // RESERVA 3: creacion → rechazo (2 historiales)
    // ========================================
    { reservaId: 3, usuarioId: USER_ADMIN_ID, accion: 'creacion', fechaHora: new Date('2026-06-08T11:00:00'), valorAnterior: null, valorNuevo: 'pendiente' },
    { reservaId: 3, usuarioId: USER_ADMIN_ID, accion: 'rechazo', fechaHora: new Date('2026-06-08T11:45:00'), valorAnterior: 'pendiente', valorNuevo: 'rechazada' },

    // ========================================
    // RESERVA 4: creacion → edicion → aprobacion (3 historiales)
    // ========================================
    { reservaId: 4, usuarioId: USER_NORMAL_ID, accion: 'creacion', fechaHora: new Date('2026-06-07T08:00:00'), valorAnterior: null, valorNuevo: 'pendiente' },
    { reservaId: 4, usuarioId: USER_NORMAL_ID, accion: 'edicion', fechaHora: new Date('2026-06-07T09:30:00'), valorAnterior: 'pendiente', valorNuevo: 'pendiente' },
    { reservaId: 4, usuarioId: USER_ADMIN_ID, accion: 'aprobacion', fechaHora: new Date('2026-06-07T10:00:00'), valorAnterior: 'pendiente', valorNuevo: 'aprobada' },

    // ========================================
    // RESERVA 5: creacion → edicion → edicion → aprobacion (4 historiales)
    // ========================================
    { reservaId: 5, usuarioId: USER_NORMAL_ID, accion: 'creacion', fechaHora: new Date('2026-06-06T09:00:00'), valorAnterior: null, valorNuevo: 'pendiente' },
    { reservaId: 5, usuarioId: USER_NORMAL_ID, accion: 'edicion', fechaHora: new Date('2026-06-06T10:00:00'), valorAnterior: 'pendiente', valorNuevo: 'pendiente' },
    { reservaId: 5, usuarioId: USER_NORMAL_ID, accion: 'edicion', fechaHora: new Date('2026-06-06T11:00:00'), valorAnterior: 'pendiente', valorNuevo: 'pendiente' },
    { reservaId: 5, usuarioId: USER_ADMIN_ID, accion: 'aprobacion', fechaHora: new Date('2026-06-06T12:00:00'), valorAnterior: 'pendiente', valorNuevo: 'aprobada' },

    // ========================================
    // RESERVA 6: creacion → edicion → cancelacion (3 historiales)
    // ========================================
    { reservaId: 6, usuarioId: USER_NORMAL_ID, accion: 'creacion', fechaHora: new Date('2026-06-05T10:00:00'), valorAnterior: null, valorNuevo: 'pendiente' },
    { reservaId: 6, usuarioId: USER_NORMAL_ID, accion: 'edicion', fechaHora: new Date('2026-06-05T11:00:00'), valorAnterior: 'pendiente', valorNuevo: 'pendiente' },
    { reservaId: 6, usuarioId: USER_NORMAL_ID, accion: 'cancelacion', fechaHora: new Date('2026-06-05T12:00:00'), valorAnterior: 'pendiente', valorNuevo: 'cancelada' },

    // ========================================
    // RESERVA 7: creacion → rechazo (2 historiales)
    // ========================================
    { reservaId: 7, usuarioId: USER_NORMAL_ID, accion: 'creacion', fechaHora: new Date('2026-06-04T13:00:00'), valorAnterior: null, valorNuevo: 'pendiente' },
    { reservaId: 7, usuarioId: USER_ADMIN_ID, accion: 'rechazo', fechaHora: new Date('2026-06-04T14:00:00'), valorAnterior: 'pendiente', valorNuevo: 'rechazada' },

    // ========================================
    // RESERVA 8: creacion → aprobacion → cancelacion (3 historiales)
    // ========================================
    { reservaId: 8, usuarioId: USER_NORMAL_ID, accion: 'creacion', fechaHora: new Date('2026-06-03T08:00:00'), valorAnterior: null, valorNuevo: 'pendiente' },
    { reservaId: 8, usuarioId: USER_ADMIN_ID, accion: 'aprobacion', fechaHora: new Date('2026-06-03T09:00:00'), valorAnterior: 'pendiente', valorNuevo: 'aprobada' },
    { reservaId: 8, usuarioId: USER_NORMAL_ID, accion: 'cancelacion', fechaHora: new Date('2026-06-03T10:00:00'), valorAnterior: 'aprobada', valorNuevo: 'cancelada' },

    // ========================================
    // RESERVA 9: creacion → edicion → edicion → edicion → aprobacion (5 historiales)
    // ========================================
    { reservaId: 9, usuarioId: USER_ADMIN_ID, accion: 'creacion', fechaHora: new Date('2026-06-02T08:00:00'), valorAnterior: null, valorNuevo: 'pendiente' },
    { reservaId: 9, usuarioId: USER_ADMIN_ID, accion: 'edicion', fechaHora: new Date('2026-06-02T09:00:00'), valorAnterior: 'pendiente', valorNuevo: 'pendiente' },
    { reservaId: 9, usuarioId: USER_ADMIN_ID, accion: 'edicion', fechaHora: new Date('2026-06-02T10:00:00'), valorAnterior: 'pendiente', valorNuevo: 'pendiente' },
    { reservaId: 9, usuarioId: USER_ADMIN_ID, accion: 'edicion', fechaHora: new Date('2026-06-02T11:00:00'), valorAnterior: 'pendiente', valorNuevo: 'pendiente' },
    { reservaId: 9, usuarioId: USER_ADMIN_ID, accion: 'aprobacion', fechaHora: new Date('2026-06-02T12:00:00'), valorAnterior: 'pendiente', valorNuevo: 'aprobada' },

    // ========================================
    // RESERVA 10: creacion → cancelacion (2 historiales)
    // ========================================
    { reservaId: 10, usuarioId: USER_NORMAL_ID, accion: 'creacion', fechaHora: new Date('2026-06-01T15:00:00'), valorAnterior: null, valorNuevo: 'pendiente' },
    { reservaId: 10, usuarioId: USER_NORMAL_ID, accion: 'cancelacion', fechaHora: new Date('2026-06-01T16:00:00'), valorAnterior: 'pendiente', valorNuevo: 'cancelada' }
];

async function seedHistorial(force = false) {
    try {
        const count = await HistorialReserva.count();

        if (count > 0 && !force) {
            console.log(`⚠️ Ya existen ${count} registros en el historial.`);
            console.log('   Usa force=true para sobrescribir.');
            return { success: false, message: 'Ya existen datos' };
        }

        if (force && count > 0) {
            await HistorialReserva.destroy({ where: {}, truncate: true });
            console.log('🗑️ Historial existente eliminado');
        }

        await HistorialReserva.bulkCreate(historialData);
        console.log(`✅ ${historialData.length} registros de historial insertados`);

        console.log('\n📊 Resumen por reserva:');
        console.log(`   Reserva 1: 2 historiales (creacion → aprobacion)`);
        console.log(`   Reserva 2: 2 historiales (creacion → cancelacion)`);
        console.log(`   Reserva 3: 2 historiales (creacion → rechazo)`);
        console.log(`   Reserva 4: 3 historiales (creacion → edicion → aprobacion)`);
        console.log(`   Reserva 5: 4 historiales (creacion → edicion → edicion → aprobacion)`);
        console.log(`   Reserva 6: 3 historiales (creacion → edicion → cancelacion)`);
        console.log(`   Reserva 7: 2 historiales (creacion → rechazo)`);
        console.log(`   Reserva 8: 3 historiales (creacion → aprobacion → cancelacion)`);
        console.log(`   Reserva 9: 5 historiales (creacion → edicion → edicion → edicion → aprobacion)`);
        console.log(`   Reserva 10: 2 historiales (creacion → cancelacion)`);

        return { success: true, count: historialData.length };

    } catch (error) {
        console.error('❌ Error:', error.message);
        return { success: false, error: error.message };
    }
}



async function seedAll(options = { force: false }) {
    const startTime = Date.now();

    try {
        console.log('INICIANDO SEED COMPLETO DE BASE DE DATOS...');
        console.log('='.repeat(60));


        // Verificar si ya existen datos
        const usuariosCount = await Usuario.count();
        const aulasCount = await Aula.count();
        const reservasCount = await Reserva.count();
        const historialCount = await HistorialReserva.count();

        

        if (options.force) {
            console.log('\n⚠️  Ya existen datos en la base de datos:');
            console.log(`   - Usuarios: ${usuariosCount}`);
            console.log(`   - Aulas: ${aulasCount}`);
            console.log(`   - Reservas: ${reservasCount}`);
            console.log(`   - Historial: ${historialCount}`);
            console.log('\n💡 Usa { force: true } para forzar la inserción o { reset: true } para resetear primero.');

            return {
                success: false,
                message: 'Ya existen datos en la base de datos. Usa force: true para sobrescribir.',
                stats: { usuariosCount, aulasCount, reservasCount, historialCount }
            };
        }

        // Ejecutar seeders en orden
        const results = {
            usuarios: { success: false, count: 0 },
            aulas: { success: false, count: 0 },
            reservas: { success: false, count: 0 },
            historial: { success: false, count: 0 }
        };

        // 1. Insertar usuarios
        console.log('\n📝 [1/4] Insertando usuarios...');
        try {
            await syncUsuariosExistentes();
            results.usuarios.success = true;
            results.usuarios.count = await Usuario.count();
            console.log(`   ✅ Usuarios insertados: ${results.usuarios.count}`);
        } catch (error) {
            console.error(`   ❌ Error en usuarios: ${error.message}`);
            throw error;
        }

        // 2. Insertar aulas
        console.log('\n🏫 [2/4] Insertando aulas...');
        try {
            await seedAulas();
            results.aulas.success = true;
            results.aulas.count = await Aula.count();
            console.log(`   ✅ Aulas insertadas: ${results.aulas.count}`);
        } catch (error) {
            console.error(`   ❌ Error en aulas: ${error.message}`);
            throw error;
        }

        // 3. Insertar reservas
        console.log('\n📅 [3/4] Insertando reservas...');
        try {
            await seedReservas();
            results.reservas.success = true;
            results.reservas.count = await Reserva.count();
            console.log(`   ✅ Reservas insertadas: ${results.reservas.count}`);
        } catch (error) {
            console.error(`   ❌ Error en reservas: ${error.message}`);
            throw error;
        }

        // 4. Insertar historial
        console.log('\n📜 [4/4] Insertando historial de reservas...');
        try {
            await seedHistorial();
            results.historial.success = true;
            results.historial.count = await HistorialReserva.count();
            console.log(`   ✅ Historial insertado: ${results.historial.count}`);
        } catch (error) {
            console.error(`   ❌ Error en historial: ${error.message}`);
            throw error;
        }

        const endTime = Date.now();
        const duration = ((endTime - startTime) / 1000).toFixed(2);

        console.log('\n' + '='.repeat(60));
        console.log('🎉 ¡SEED COMPLETADO EXITOSAMENTE!');
        console.log(`⏱️  Tiempo total: ${duration} segundos`);

        // Estadísticas finales
        console.log('\n📊 ESTADÍSTICAS FINALES:');
        console.log(`   👥 Usuarios: ${results.usuarios.count}`);
        console.log(`   🏫 Aulas: ${results.aulas.count}`);
        console.log(`   📅 Reservas: ${results.reservas.count}`);
        console.log(`   📜 Historial: ${results.historial.count}`);

        // Calcular reservas activas
        return {
            success: true,
            message: 'Seed completado exitosamente',
            duration: `${duration} segundos`,
            stats: results
        };

    } catch (error) {
        console.error('\n❌ ERROR EN SEED:', error.message);
        return {
            success: false,
            message: `Error en seed: ${error.message}`,
            error: error
        };
    }
}

// Exportar funciones
module.exports = {
    seedAll        // Función principal con opciones
};
