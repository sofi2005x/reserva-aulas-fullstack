
const Usuario = require('../models/Usuario');

class UsuarioSyncService {
    /**
     * Sincroniza un usuario de Keycloak con la base de datos local
     */
    static async syncFromKeycloak(result, keycloakUserData) {
        // Buscar si ya existe
        let usuario = await Usuario.findByPk(result);
        
        if (!usuario) {
            // Crear registro local con el ID de Keycloak
            usuario = await Usuario.create({
                id: result,  // Usar el mismo ID que Keycloak
                activo: true
            });
        }
        
        return usuario;
    }
}

module.exports = UsuarioSyncService;