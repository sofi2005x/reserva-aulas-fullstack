const jwt = require('jsonwebtoken');
const jwksClient = require('jwks-rsa');
const AppError = require('../../core/utils/AppError');

// Cliente JWKS para obtener las claves públicas de Keycloak
const client = jwksClient({
    jwksUri: `${process.env.KEYCLOAK_AUTH_SERVER_URL}/realms/${process.env.KEYCLOAK_REALM}/protocol/openid-connect/certs`,
    cache: true,                       // Cachear las claves por 10 minutos
    cacheMaxEntries: 5,                // Máximo de claves en cache
    cacheMaxAge: 600000                // 10 minutos en milisegundos
});

// Función para obtener la clave pública
function getKey(header, callback) {
    client.getSigningKey(header.kid, (err, key) => {
        if (err) {
            return callback(err);
        }
        const signingKey = key.getPublicKey();
        callback(null, signingKey);
    });
}

class AuthMiddleware {
    /**
     * Middleware de autenticación - verifica el token JWT con firma
     */
    static authenticate(req, res, next) {
        try {
            // PASO 1: Obtener token del header Authorization
            const authHeader = req.headers.authorization;
            
            if (!authHeader || !authHeader.startsWith('Bearer ')) {
                throw new AppError('Token no proporcionado', 401);
            }

            const token = authHeader.split(' ')[1];

            // PASO 2: Verificar el token con la clave pública de Keycloak
            jwt.verify(token, getKey, {
                algorithms: ['RS256'],
                ignoreExpiration: false
            }, (err, decoded) => {
                
                // Si hay error de verificación
                if (err) {
                    if (err.name === 'TokenExpiredError') {
                        return next(new AppError('Token expirado', 401));
                    }
                    if (err.name === 'JsonWebTokenError') {
                        return next(new AppError('Token inválido', 401));
                    }
                    return next(new AppError('Error verificando token', 401));
                }

                // PASO 3: Guardar usuario en req
                req.user = {
                    id: decoded.sub,
                    username: decoded.preferred_username,
                    email: decoded.email,
                    name: decoded.name,
                    givenName: decoded.given_name,
                    familyName: decoded.family_name,
                    emailVerified: decoded.email_verified,
                    roles: decoded.realm_access?.roles || []
                };

                next();
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * Middleware de autorización - verifica roles
     * @param {string|string[]} requiredRoles - Rol o roles permitidos
     */
    static authorize(requiredRoles) {
        return (req, res, next) => {
            // PASO 1: Verificar que el usuario está autenticado
            if (!req.user) {
                throw new AppError('No autenticado', 401);
            }

            // PASO 2: Si no se requiere rol específico, pasar
            if (!requiredRoles) {
                return next();
            }

            // PASO 3: Normalizar roles requeridos a array
            const rolesArray = Array.isArray(requiredRoles) ? requiredRoles : [requiredRoles];

            // PASO 4: Verificar si el usuario tiene alguno de los roles requeridos
            const tieneRol = rolesArray.some(rol => req.user.roles.includes(rol));

            if (!tieneRol) {
                throw new AppError('No autorizado - Rol insuficiente', 403);
            }

            next();
        };
    }

    /**
     * Middleware para roles fijos (sin verificar contra Keycloak)
     * Útil si solo querés usar los roles locales (usuario/admin)
     */
    static authorizeLocal(requiredRoles) {
        const rolesPermitidos = Array.isArray(requiredRoles) ? requiredRoles : [requiredRoles];
        
        return (req, res, next) => {
            if (!req.user) {
                throw new AppError('No autenticado', 401);
            }

            // Roles locales vs roles de Keycloak
            const tieneRol = rolesPermitidos.some(rol => {
                if (rol === 'admin') return req.user.roles.includes('admin');
                if (rol === 'usuario') return req.user.roles.includes('usuario') || req.user.roles.includes('admin');
                return false;
            });

            if (!tieneRol) {
                throw new AppError('No autorizado - Rol insuficiente', 403);
            }

            next();
        };
    }
}

module.exports = AuthMiddleware;