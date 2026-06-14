/**
 * Representa los espacios físicos disponibles para reservar.
 * 
 * Basado en el enunciado del TP:
 * - Una aula puede tener muchas reservas asociadas
 * - El campo 'activa' permite deshabilitar aulas sin borrarlas
 * - La capacidad se valida contra cantidadPersonas de la reserva
 * - Los recursos son equipamiento disponible (proyector, laboratorio, etc.)
 */

const { Model, DataTypes } = require('sequelize');
const sequelize = require('../../core/config/db');

class Aula extends Model {}

Aula.init({
    /**
     * IDENTIFICADOR ÚNICO DEL AULA
     */
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,      // Auto-incremental para simplificar
        allowNull: false
    },

    /**
     * NOMBRE O CÓDIGO DEL AULA
     * Ejemplos: "A4", "910", "Laboratorio A6", "Auditorio"
     */
    nombre: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
            notEmpty: {
                msg: 'El nombre del aula no puede estar vacío'
            },
            len: {
                args: [1, 100],
                msg: 'El nombre debe tener entre 1 y 100 caracteres'
            }
        }
    },

    /**
     * UBICACIÓN FÍSICA DEL AULA
     */
    ubicacion: {
        type: DataTypes.STRING,
        allowNull: false
    },

    /**
     * CAPACIDAD MÁXIMA DE PERSONAS
     * 
     * Según enunciado: "Cantidad máxima de personas permitidas"
     * Validación crítica: las reservas no pueden superar este valor
     */
    capacidad: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
            min: {
                args: [1],
                msg: 'La capacidad debe ser al menos 1 persona'
            },
            max: {
                args: [500],
                msg: 'La capacidad no puede superar las 500 personas'
            },
            isInt: {
                msg: 'La capacidad debe ser un número entero'
            }
        }
    },

    /**
     * RECURSOS DISPONIBLES
     * 
     * Según enunciado: "Equipamiento disponible en el aula"
     * Ejemplos: "proyector", "pizarra", "computadoras", "parlantes", "laboratorio"
     */
    recursos: {
        type: DataTypes.STRING,
        allowNull: true,
        defaultValue: '',
        get() {
            // Si se guardan como "proyector,pizarra,computadoras"
            // al leerlo se convierte a array
            const rawValue = this.getDataValue('recursos');
            if (!rawValue) return [];
            return rawValue.split(',').map(r => r.trim());
        },
        set(value) {
            // Si se envía como array, se convierte a string para guardar
            if (Array.isArray(value)) {
                this.setDataValue('recursos', value.join(','));
            } else {
                this.setDataValue('recursos', value);
            }
        }
    },

    /**
     * ESTADO ACTIVO DEL AULA
     * Según enunciado: "Indica si el aula puede recibir nuevas reservas"
     * 
     * true:  Aula disponible para reservas
     * false: Aula deshabilitada (mantenimiento, fuera de servicio)
     * 
     * IMPORTANTE: Al crear/editar reservas, se debe verificar que aula.activa === true
     */
    activa: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
        comment: 'false = aula fuera de servicio, no se permiten nuevas reservas'
    },

    imagenUrl: {
        type: DataTypes.STRING(500),
        allowNull: true,
        defaultValue: null,
        validate: {
            isUrl: {
                msg: 'El campo imageUrl debe ser una URL válida'
            }
        },
        comment: 'URL de la imagen del aula'
    }
}, {
    sequelize,
    modelName: 'Aula',
    tableName: 'aulas',
    timestamps: true,           // createdAt, updatedAt automáticos
    underscored: true,          // created_at, updated_at en BD
    paranoid: false,            // No soft-delete, las aulas se eliminan o se desactivan
});
 
/**
 * RELACIONES
 * 
 * Una Aula tiene muchas Reservas
 * Esta relación se define en el modelo Reserva, no aquí,
 * para evitar dependencias circulares.
 * 
 * En models/reserva.js:
 *   Reserva.belongsTo(Aula, { foreignKey: 'aulaId' })
 * 
 * Y en este modelo se define el "hasMany" opcionalmente:
 *   Aula.hasMany(Reserva, { foreignKey: 'aulaId' })
 */

module.exports = Aula;