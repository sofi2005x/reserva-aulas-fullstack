const { Model, DataTypes } = require('sequelize');
const sequelize = require('../../core/config/db');

class HistorialReserva extends Model {}

HistorialReserva.init({
    /**
     * IDENTIFICADOR ÚNICO DEL REGISTRO DE AUDITORÍA
     */
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        allowNull: false,
        autoIncrement: true,
    },

    /**
     * ID DE LA RESERVA AFECTADA
     * 
     * NOTA: Relación sin definir aquí para evitar circularidad.
     * Se define en el modelo Reserva o mediante association en index.js
     * 
     * Ejemplo: id de la reserva que se modificó
     */
    reservaId: {
        type: DataTypes.INTEGER,
        allowNull: false,
    },

    /**
     * ID DEL USUARIO QUE REALIZÓ LA ACCIÓN
     * 
     * Ejemplos:
     *   - "08bcf2f2-6cc4-4036-b436-c0b71e40818a" (usuario normal)
     *   - "3513b931-bff3-4190-8781-c242c30314e2" (admin)
     * 
     */
    usuarioId: {
        type: DataTypes.STRING,
        allowNull: false,
    },

     /**
     * ACCIÓN REALIZADA SOBRE LA RESERVA
     * 
     * Valores posibles:
     * - creacion:     Usuario creó una nueva reserva
     * - edicion:      Usuario/admin modificó datos de la reserva
     * - aprobacion:   Admin aprobó la reserva
     * - rechazo:      Admin rechazó la reserva
     * - cancelacion:  Usuario/admin canceló la reserva
     */
    accion: {
        type: DataTypes.ENUM('creacion', 'edicion', 'aprobacion', 'rechazo', 'cancelacion'),
        allowNull: false,
    },
    fechaHora: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
    },

    /* estos dos valores solamente guardan el valor del estado de la reserva que fue modificada */
    valorAnterior: {
        type: DataTypes.ENUM('pendiente', 'aprobada', 'rechazada', 'cancelada'),
        allowNull: true,
    },

    valorNuevo: {
        type: DataTypes.ENUM('pendiente', 'aprobada', 'rechazada', 'cancelada'),
        allowNull: true,
    },

    /**
     * DATOS EXTRA (información adicional en formato JSON)
     * 
     * Ejemplos:
     *   - Para edición: { "cambios": { "fechaInicio": "2026-06-20", "cantidadPersonas": 25 } }
     *   - Para aprobación: { "aprobadoPor": "admin@test.com", "fechaAprobacion": "2026-06-12T10:00:00" }
     *   - Para rechazo: { "motivo": "Aula no disponible", "rechazadoPor": "admin@test.com" }
     *   - Para cancelación: { "motivo": "Cambio de planes", "canceladoPor": "user@test.com" }
     *   - Para creación: { "fechaCreacion": "2026-06-12T09:00:00" }
     */
    datosExtra: {
        type: DataTypes.TEXT,
        allowNull: true,
        get() {
            const rawValue = this.getDataValue('datosExtra');
            if (!rawValue) return null;
            try {
                return JSON.parse(rawValue);
            } catch {
                return rawValue;
            }
        },
        set(value) {
            if (value && typeof value === 'object') {
                this.setDataValue('datosExtra', JSON.stringify(value));
            } else {
                this.setDataValue('datosExtra', value);
            }
        }
    }
}, {
    sequelize,
    modelName: 'HistorialReserva',
    tableName: 'historial_reservas',
    timestamps: true,           // createdAt, updatedAt automáticos
    underscored: true,          // created_at, updated_at en BD
});


// RELACIONES 

/**
 * NOTA IMPORTANTE SOBRE RELACIONES:
 * 
 * Para evitar dependencias circulares, las relaciones se definen:
 * 1. En este archivo: se establece la relación con Usuario (que ya está cargado)
 * 2. En reserva.js: se define HistorialReserva.belongsTo(Reserva)
 * 
 * Esto evita el problema de carga circular (Reserva ↔ HistorialReserva)
 */

// Relación con Usuario (NO causa problema, Usuario ya está definido)
const Usuario = require('../../auth/models/Usuario');

// Usuario → HistorialReserva (One-to-Many)
Usuario.hasMany(HistorialReserva, {
    foreignKey: 'usuarioId',
    as: 'historial'
});

// HistorialReserva → Usuario (Many-to-One)
HistorialReserva.belongsTo(Usuario, {
    foreignKey: 'usuarioId',
    as: 'usuario'
});

/**
 * Relación con Reserva:
 * 
 * Se define en el modelo Reserva (reserva.js) para evitar circularidad:
 * 
 *   HistorialReserva.belongsTo(Reserva, {
 *       foreignKey: 'reservaId',
 *       as: 'historial'
 *   });
 * 
 * Y en Reserva:
 * 
 *   Reserva.hasMany(HistorialReserva, {
 *       foreignKey: 'reservaId',
 *       as: 'historial'
 *   });
 */

module.exports = HistorialReserva;