/**
 * Este modelo es una representación MÍNIMA del usuario en nuestra base de datos.
 * 
 * ¿Por qué tan simple?
 * 
 * Keycloak actúa como la FUENTE DE VERDAD (Source of Truth) para los usuarios.
 * Los siguientes datos se gestionan EXCLUSIVAMENTE en Keycloak:
 *   - nombre (firstName / lastName)
 *   - email
 *   - rol (usuario/admin)
 *   - contraseña
 *   - verificación de email
 *   - ID del usuario (UUID)
 * 
 * ¿Qué guardamos localmente?
 * 
 * Solo guardamos el ID de Keycloak como referencia y datos que son EXCLUSIVOS
 * de nuestra aplicación y que Keycloak no maneja:
 *   - activo: Estado ACTIVO/DESACTIVADO específico de nuestra app
 *     (distinto al estado que pueda tener en Keycloak)
 * 
 * Ventajas de este enfoque:
 * 
 * 1. NO duplicamos información (evitamos inconsistencia de datos)
 * 2. Keycloak sigue siendo la única fuente de verdad para autenticación
 * 3. Si un usuario cambia su email en Keycloak, no tenemos que actualizar nada
 * 4. Los roles se obtienen directamente del token JWT, no de nuestra BD
 * 5. Simplificamos el mantenimiento y sincronización
 * 
 * NOTA: Cuando necesitemos datos completos del usuario (nombre, email, rol),
 *       los obtenemos del token JWT decodificado o consultando la API de Keycloak.
 * 
 */

const { DataTypes, Model } = require('sequelize');
const sequelize = require('../../core/config/db');

class Usuario extends Model {}

Usuario.init({
    /**
     * ID del usuario - Proviene de Keycloak (UUID)
     * 
     * Este es el mismo ID que Keycloak asigna al usuario cuando se crea.
     * Lo usamos como PRIMARY KEY para mantener consistencia entre sistemas.
     * 
     * Ejemplo: "1503c1fb-0d2b-4956-94c9-a68eb82642fc"
     */
    id: {
        type: DataTypes.STRING(36),  // UUID tiene 36 caracteres
        primaryKey: true,
        allowNull: false,
        comment: 'ID del usuario en Keycloak (UUID)'
    },
    
    /**
     * Estado ACTIVO del usuario en nuestra aplicación
     * 
     * Este campo es INDEPENDIENTE del estado en Keycloak.
     * Nos permite desactivar usuarios en nuestra app sin afectar su cuenta
     * en Keycloak (útil para suspensiones temporales, bajas lógicas, etc.)
     * 
     * Valores posibles:
     *   - true:  Usuario activo, puede usar la aplicación
     *   - false: Usuario desactivado, no puede acceder (aunque su cuenta
     *            en Keycloak siga activa)
     */
    activo: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
        comment: 'Estado del usuario en nuestra app (independiente de Keycloak)'
    }
}, {
    sequelize,
    modelName: 'Usuario',
    tableName: 'usuarios',
    timestamps: true,          // createdAt, updatedAt
    underscored: true
});

module.exports = Usuario;