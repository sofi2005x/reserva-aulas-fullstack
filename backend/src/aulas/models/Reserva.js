/**
 * MODELO DE RESERVA
 * 
 * Representa la solicitud concreta de uso de un aula.
 * 
 * Basado en el enunciado del TP:
 * - Una reserva pertenece a un aula y a un usuario
 * - Estados: pendiente, aprobada, cancelada, rechazada
 * - No se permite volver de cancelada/rechazada a otro estado
 * - Validaciones: capacidad, superposición horaria, horario laboral
 */

const { DataTypes, Model } = require('sequelize');

// Trae la conexion a la base de datos SQLite.
const sequelize = require('../../core/config/db');

// Modelos relacionados
const Usuario = require('../../auth/models/Usuario'); 
const Aula = require('./Aula'); 

// Crea el modelo Reserva usando la clase base de Sequelize.
class Reserva extends Model { }

// Define la tabla reservas y las columnas que va a tener.
Reserva.init({
    /**
     * IDENTIFICADOR ÚNICO DE LA RESERVA
     */
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
    },

    /**
     * ID DEL AULA RESERVADA
     */
    aulaId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        field: 'aula_id',
        references: {
            model: Aula,
            key: 'id'
        }
    },

    /**
     * ID DEL USUARIO SOLICITANTE
     * 
     * Clave foránea que referencia al usuario en Keycloak.
     * Usa STRING porque el ID de Keycloak es UUID.
     */
    usuarioId: { //usuario dueño de la reserva
        type: DataTypes.STRING,
        allowNull: false,
        field: 'usuario_id',
        // Clave foranea: apunta al id de la tabla usuarios.
        references: {
            model: Usuario,
            key: 'id'
        }
    },

    /**
     * ESTADO ACTUAL DE LA RESERVA
     * 
     * Según enunciado - Flujo de estados:
     * 
     * pendiente → aprobada o rechazada
     * pendiente o aprobada → cancelada
     * 
     * NO permitido: cancelada/rechazada → otro estado
     * 
     * Estados posibles:
     * - pendiente:  Reserva creada, esperando aprobación del admin
     * - aprobada:   Admin aprobó, reserva confirmada
     * - rechazada:  Admin rechazó (no consume cupo)
     * - cancelada:  Usuario o admin canceló (no consume cupo)
     */
    estado: {
        type: DataTypes.ENUM('pendiente', 'aprobada', 'rechazada', 'cancelada'),    // estados posibles
        allowNull: false,
        defaultValue: 'pendiente',
        allowNull: false,
        defaultValue: 'pendiente'
    },

    fechaInicio: {
        type: DataTypes.DATE, // fecha y hora en la que empieza la reserva
        allowNull: false,
        field: 'fecha_inicio',
        validate: {
            isDate: true
        }
    },

    fechaFin: {
        type: DataTypes.DATE, // fecha y hora en la que termina la reserva
        allowNull: false,
        field: 'fecha_fin',
        validate: {
            isDate: true,
            esPosteriorAFechaInicio(value) { //validacion : evita que una reserva termine antes o al mismo tiempo que empieza
                if (this.fechaInicio && value <= this.fechaInicio) {
                    throw new Error('La fecha de fin debe ser posterior a la fecha de inicio');
                }
            }
        }
    },

    /**
     * CANTIDAD DE PERSONAS
     * 
     * Validación crítica: No debe superar la capacidad del aula.
     * Esta validación se hace en el servicio (requiere consulta al modelo Aula)
     */
    cantidadPersonas: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
            min: {
                args: [1],
                msg: 'La cantidad de personas debe ser al menos 1'
            }
        }
    },

    /**
     * MOTIVO DE LA RESERVA
     * 
     * Ejemplos: "Clase de consulta", "Examen final", "Reunión de cátedra"
     */
    motivo: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
            notEmpty: {
                msg: 'El motivo de la reserva no puede estar vacío'
            },
            len: {
                args: [3, 255],
                msg: 'El motivo debe tener entre 3 y 255 caracteres'
            }
        }
    },
    
    observaciones: {
        type: DataTypes.TEXT, // comentario opcional sobre la reserva
        allowNull: true
    }
    
}, {
    // Le indica a Sequelize que use esta conexion y cree la tabla reservas.
    sequelize,
    modelName: 'Reserva',
    tableName: 'reservas',
    timestamps: true,           // createdAt, updatedAt automáticos
    underscored: true,          // created_at, updated_at en BD
});


// relacion con usuario -> 1 usuario puede tener muchas reservas y 1 reserva tiene un usuario.
Usuario.hasMany(Reserva, {  
    foreignKey: 'usuarioId',
    as: 'reservas'
});

Reserva.belongsTo(Usuario, {
    foreignKey: 'usuarioId',
    as: 'usuario'
});

// relacion con aula -> 1 aula puede tener muchas reservas y 1 reserva tiene un aula.
Aula.hasMany(Reserva, {
    foreignKey: 'aulaId',
    as: 'reservas'
});

Reserva.belongsTo(Aula, {
    foreignKey: 'aulaId',
    as: 'aula'
});

module.exports = Reserva;

