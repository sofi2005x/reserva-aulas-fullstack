
const AppError = require('../../core/utils/AppError');


class KeycloakAdminService {
  
    /**
     * PROPIEDADES ESTÁTICAS
     * 
     * Se cargan una sola vez desde las variables de entorno
     */
    static keycloakUrl = process.env.KEYCLOAK_AUTH_SERVER_URL;
    static realm = process.env.KEYCLOAK_REALM;
    static clientId = process.env.KEYCLOAK_CLIENT_ID;
    static adminUser = process.env.KEYCLOAK_ADMIN_USER;
    static adminPass = process.env.KEYCLOAK_ADMIN_PASSWORD;

    /**
     * OBTENER TOKEN DE ADMINISTRADOR
     * 
     * @returns {Promise<string>} access_token de administrador
     * @throws {Error} Si falla la autenticación
     */
    static async obtenerTokenAdmin() {
        // PASO 1: Loggear inicio del proceso
        console.log('Obteniendo token de admin para Keycloak');
        console.log('URL:', this.keycloakUrl);
        console.log('Admin user:', this.adminUser);

        // No loguees la contraseña por seguridad, pero podés verificar que existe
        console.log('Admin pass existe?', !!this.adminPass);

        // PASO 2: Construir parámetros del formulario
        const params = new URLSearchParams({
            grant_type: 'password',
            client_id: 'admin-cli',           // Cliente interno de Keycloak
            username: this.adminUser,          // Usuario administrador
            password: this.adminPass           // Contraseña del administrador
        });

        // PASO 3: Construir URL completa
        const url = `${this.keycloakUrl}/realms/${this.realm}/protocol/openid-connect/token`;
        console.log('Request URL:', url);
        
        // PASO 4: Hacer petición POST
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: params
        });

        // PASO 5: Leer respuesta
        const responseText = await response.text();

        // PASO 6: Verificar si fue exitosa
        if (!response.ok) {
            const statusCode = response.status === 401 ? 401 : 500;
            throw new AppError(`Error obteniendo token: ${response.status} - ${responseText}`, statusCode);
        }

        // PASO 7: Parsear JSON y devolver access_token
        const data = JSON.parse(responseText);
        return data.access_token;
    }

    /**
     * CREAR USUARIO EN KEYCLOAK
     * 
     * @param {Object} userData - { email, password, rol, firstName, lastName }
     * @returns {Promise<string>} ID del usuario creado
     */
    static async createUser(userData) {
        // PASO 1: Loggear inicio
        console.log(`Creando usuario en Keycloak --> EMAIL: ${userData.email} | USERNAME: ${userData.email}`);

        // PASO 2: Obtener token de administrador
        const token = await this.obtenerTokenAdmin();

        // PASO 3: Construir DTO de usuario para Keycloak
        const keycloakUser = {
            username: userData.email,
            email: userData.email,
            firstName: userData.firstName || '',
            lastName: userData.lastName || '',
            enabled: true,
            emailVerified: false,
            credentials: [
                {
                    type: 'password',
                    value: userData.password,
                    temporary: false
                }
            ]
        };

        // PASO 4: Construir URL y hacer POST
        const url = `${this.keycloakUrl}/admin/realms/${this.realm}/users`;
        
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(keycloakUser)
        });

        // PASO 5: Validar respuesta (debe ser 201 Created)
        if (response.status !== 201) {
            const error = await response.text();

            // Si es 409, el usuario ya existe (email duplicado)
            if (response.status === 409) {
                throw new AppError('El email ya está registrado', 409);
            }
            
            // Si es 400, datos inválidos
            if (response.status === 400) {
                throw new AppError('Datos de usuario inválidos', 400);
            }
            
            // Otro error: problema con Keycloak
            throw new AppError(`Error creando usuario: ${response.status} - ${error}`, 500);
        }

        // PASO 6: Extraer ID del usuario desde Location header
        const location = response.headers.get('location');
        let userId = null;

        if (location) {
            userId = location.split('/').pop();
            console.log(`ID obtenido desde Location: ${userId}`);
        } else {
            console.log('Location header no disponible, usando búsqueda...');
            userId = await this.findUserIdWithRetry(userData.email, token);
        }

        // PASO 7: Asignar rol si se especificó
        if (userData.rol) {
            await this.assignRole(userId, userData.rol);
        }

        // PASO 8: Devolver ID del usuario
        return userId;
    }

    /**
     * BUSCAR USUARIO POR EMAIL CON REINTENTOS
     * 
     * @param {string} email - Email del usuario
     * @param {string} token - Token de administrador
     * @param {number} maxRetries - Máximo de reintentos (default 5)
     * @param {number} retryDelayMs - Espera entre reintentos (default 500ms)
     * @returns {Promise<string>} ID del usuario
     */
    static async findUserIdWithRetry(email, token, maxRetries = 5, retryDelayMs = 500) {
        for (let i = 0; i < maxRetries; i++) {
            try {
                const userId = await this.findUserIdByEmail(email, token);
                if (userId) {
                    return userId;
                }
            } catch (error) {
                console.warn(`Intento ${i + 1} fallado: ${error.message}`);
            }

            if (i < maxRetries - 1) {
                await new Promise(resolve => setTimeout(resolve, retryDelayMs));
            }
        }

        throw new AppError(`No se encontró el usuario después de ${maxRetries} intentos`, 404);
    }

    /**
     * BUSCAR USUARIO POR EMAIL
     * 
     * @param {string} email - Email del usuario
     * @param {string} token - Token de administrador
     * @returns {Promise<string|null>} ID del usuario o null
     */
    static async findUserIdByEmail(email, token) {

        // decodifica el email y lo agrega al endpoint a hitear
        const encodedEmail = encodeURIComponent(email);
        const url = `${this.keycloakUrl}/admin/realms/${this.realm}/users?email=${encodedEmail}`;

        // setea el token del admin
        const response = await fetch(url, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new AppError(`Error buscando usuario por Email: ${email}`, 500);
        }

        // debería devolver solo uno, pero se gestiona la posibilidad de una lista...
        const users = await response.json();
        
        if (users && users.length > 0) {
            return users[0].id;
        }
        
        return null;
    }

    /**
     * ASIGNAR ROL A UN USUARIO
     * 
     * @param {string} userId - ID del usuario en Keycloak
     * @param {string} roleName - Nombre del rol (admin, usuario, etc.)
     * @returns {Promise<void>}
     */
    static async assignRole(userId, roleName) {
        console.log(`Asignando rol '${roleName}' al usuario '${userId}'`);

        // Validar si el rol es válido
        const rolesValidos = ['admin', 'usuario', 'supervisor'];
        if (!rolesValidos.includes(roleName)) {
            console.warn(`Rol '${roleName}' no válido, asignando 'usuario' por defecto`);
            roleName = 'usuario';
        }

        // obtener token nuevamente de admin, realmente 
        const token = await this.obtenerTokenAdmin();

        // PASO 1: Obtener el rol completo
        const roleUrl = `${this.keycloakUrl}/admin/realms/${this.realm}/roles/${roleName}`;
        const roleResponse = await fetch(roleUrl, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (!roleResponse.ok) {
            // 404 = el rol no existe en Keycloak
            if (roleResponse.status === 404) {
                throw new AppError(`Rol '${roleName}' no encontrado en Keycloak`, 404);
            }
            // Otro error de Keycloak
            throw new AppError(`Error obteniendo rol: ${roleResponse.status}`, 500);
        }

        const role = await roleResponse.json();

        // PASO 2: Asignar el rol al usuario
        const assignUrl = `${this.keycloakUrl}/admin/realms/${this.realm}/users/${userId}/role-mappings/realm`;
        
        const assignResponse = await fetch(assignUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify([role])
        });

        if (!assignResponse.ok) {
            // 404 = usuario no encontrado
            if (assignResponse.status === 404) {
                throw new AppError(`Usuario no encontrado`, 404);
            }
            // Otro error de Keycloak
            throw new AppError(`Error asignando rol: ${assignResponse.status}`, 500);
        }

        console.log(`✅ Rol '${roleName}' asignado al usuario '${userId}'`);
    }


    /*
        EMPIEZA LOGIN LOGOUT Y REFRESH
    */


    /**
     * DECODIFICAR TOKEN JWT
     * 
     * @param {string} token - Token JWT a decodificar
     * @returns {Object|null} Payload decodificado o null
     */
    static decodificarToken(token) {
        try {
            // El token tiene 3 partes separadas por puntos
            const partes = token.split('.');
            if (partes.length !== 3) {
                throw new Error('Token inválido');
            }
            
            // La segunda parte es el payload (datos)
            const payloadBase64 = partes[1];
            
            // Decodificar Base64 a string
            const payloadJson = Buffer.from(payloadBase64, 'base64').toString('utf8');
            
            // Parsear JSON
            const payload = JSON.parse(payloadJson);
            
            return payload;
        } catch (error) {
            console.error('Error decodificando token:', error);
            return null;
        }
    }

    /**
     * LOGIN DE USUARIO
     * 
     * Autentica un usuario usando Direct Access Grants
     * 
     * @param {string} email - Email del usuario
     * @param {string} password - Contraseña del usuario
     * @returns {Promise<Object>} { success, accessToken, refreshToken, expiresIn, user }
     */
    static async loginUser(email, password) {
        // PASO 1: Construir parámetros
        const params = new URLSearchParams({
            client_id: this.clientId,
            grant_type: 'password',
            username: email,
            password: password,
            scope: 'openid email profile'
        });

        // PASO 2: Construir URL y hacer POST
        const url = `${this.keycloakUrl}/realms/${this.realm}/protocol/openid-connect/token`;
        // https://labsys.frc.utn.edu.ar/aim/realms/dds-materia/protocol/openid-connect/token
        
        /*
        URLSearchParams {
            'client_id' => 'tpi-dds-client',
            'grant_type' => 'password',
            'username' => 'user_dos_uno@gmail.com',
            'password' => 'clave1234',
            'scope' => 'openid email profile' }
        */
        console.log(params)
        
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: params
        });

        // PASO 3: Verificar credenciales
        if (!response.ok) {
            // Keycloak devuelve 401 cuando las credenciales son inválidas
            if (response.status === 401) {
                throw new AppError('Credenciales inválidas', 401);
            }
            // Error de Keycloak
            throw new AppError('Error en el servidor de autenticación', 500);
        }

        // PASO 4: Parsear respuesta
        const data = await response.json();
        
        // PASO 5: Decodificar token para obtener datos del usuario
        const userInfo = this.decodificarToken(data.access_token);
        
        // PASO 6: Devolver respuesta completa
        return {
            success: true,
            accessToken: data.access_token,
            refreshToken: data.refresh_token,
            expiresIn: data.expires_in,
            user: {
                id: userInfo?.sub,    // ID del usuario en Keycloak
                username: userInfo?.preferred_username,
                email: userInfo?.email,
                name: userInfo?.name,
                givenName: userInfo?.given_name,
                familyName: userInfo?.family_name,
                emailVerified: userInfo?.email_verified,
                roles: userInfo?.realm_access?.roles || []    // Roles siempre en una lista
            }
        };
    }


    /**
     * REFRESCAR ACCESS TOKEN
     * 
     * @param {string} refreshToken - Refresh token válido
     * @returns {Promise<Object>} { success, accessToken, expiresIn }
     */
    static async refreshAccessToken(refreshToken) {
        const params = new URLSearchParams({
            client_id: this.clientId,
            grant_type: 'refresh_token',
            refresh_token: refreshToken
        });

        const url = `${this.keycloakUrl}/realms/${this.realm}/protocol/openid-connect/token`;
        
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: params
        });

        if (!response.ok) {
            return { success: false, error: 'Refresh token inválido' };
        }

        const data = await response.json();

        // PASO 5: Decodificar token para obtener datos del usuario
        const userInfo = this.decodificarToken(data.access_token);
        
        return {
            success: true,
            accessToken: data.access_token,
            expiresIn: data.expires_in, 
            user: {
                id: userInfo?.sub,    // ID del usuario en Keycloak
                username: userInfo?.preferred_username,
                email: userInfo?.email,
                name: userInfo?.name,
                givenName: userInfo?.given_name,
                familyName: userInfo?.family_name,
                emailVerified: userInfo?.email_verified,
                roles: userInfo?.realm_access?.roles || []    // Roles siempre en una lista
            }
        };
    }

    /**
     * LOGOUT / CIERRE DE SESIÓN
     * 
     * @param {string} refreshToken - Refresh token a invalidar
     * @returns {Promise<void>}
     */
    static async logout(refreshToken) {
        const params = new URLSearchParams({
            client_id: this.clientId,
            refresh_token: refreshToken
        });

        const url = `${this.keycloakUrl}/realms/${this.realm}/protocol/openid-connect/logout`;
        
        await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: params
        });
    }
}

// Exportar la clase directamente (sin instanciar)
module.exports = KeycloakAdminService;