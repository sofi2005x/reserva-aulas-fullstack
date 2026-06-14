// tests/setup.js
process.env.NODE_ENV = 'test';
process.env.PORT = 3001;

// ================================================================
// SILENCIAR TODOS LOS LOGS DURANTE LAS PRUEBAS
// ================================================================
jest.spyOn(console, 'log').mockImplementation(() => {});
jest.spyOn(console, 'error').mockImplementation(() => {});
jest.spyOn(console, 'warn').mockImplementation(() => {});

// ================================================================
// MOCKEAR COMPLETAMENTE EL SEEDER PARA QUE NO SE EJECUTE
// ================================================================
jest.mock('../src/core/semillas/semilla', () => ({
    seedAll: jest.fn().mockResolvedValue({ success: true })
}));

// ================================================================
// MOCKEAR SEQUELIZE PARA SILENCIAR LOGS
// ================================================================
jest.mock('sequelize', () => {
    const actualSequelize = jest.requireActual('sequelize');
    return {
        ...actualSequelize,
        Sequelize: class extends actualSequelize.Sequelize {
            constructor(...args) {
                super(...args);
                this.options.logging = false;
            }
        }
    };
});

// ================================================================
// USUARIOS MOCK
// ================================================================
const mockUser = {
    id: '08bcf2f2-6cc4-4036-b436-c0b71e40818a',
    username: 'user_dos_uno',
    email: 'user_dos_uno@gmail.com',
    name: 'User DosUno',
    roles: ['usuario']
};

const mockAdmin = {
    id: '3513b931-bff3-4190-8781-c242c30314e2',
    username: 'admin_dos_uno',
    email: 'admin_dos_uno@gmail.com',
    name: 'Admin DosUno',
    roles: ['admin', 'usuario']
};

const MOCK_USER_TOKEN = 'mock-user-token-123';
const MOCK_ADMIN_TOKEN = 'mock-admin-token-456';

// ================================================================
// MOCKEAR MIDDLEWARE DE AUTENTICACIÓN
// ================================================================
jest.mock('../src/auth/middleware/authMiddleware', () => ({
    authenticate: (req, res, next) => {
        const authHeader = req.headers.authorization;
        
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ success: false, message: 'Token no proporcionado' });
        }

        const token = authHeader.split(' ')[1];
        
        if (token === MOCK_USER_TOKEN) {
            req.user = { ...mockUser };
            next();
        } else if (token === MOCK_ADMIN_TOKEN) {
            req.user = { ...mockAdmin };
            next();
        } else {
            return res.status(401).json({ success: false, message: 'Token inválido' });
        }
    },
    authorize: (requiredRoles) => {
        return (req, res, next) => {
            if (!req.user) {
                return res.status(401).json({ success: false, message: 'No autenticado' });
            }
            if (!requiredRoles) {
                return next();
            }
            const rolesArray = Array.isArray(requiredRoles) ? requiredRoles : [requiredRoles];
            const tieneRol = rolesArray.some(rol => req.user.roles.includes(rol));
            if (!tieneRol) {
                return res.status(403).json({ success: false, message: 'No autorizado' });
            }
            next();
        };
    }
}));

// ================================================================
// MOCKEAR OTRAS DEPENDENCIAS
// ================================================================
jest.mock('jwks-rsa', () => ({
    __esModule: true,
    default: jest.fn().mockReturnValue({
        getSigningKey: jest.fn((kid, cb) => cb(null, { getPublicKey: () => 'test-key' }))
    })
}));

jest.mock('jsonwebtoken', () => ({
    verify: jest.fn(),
    decode: jest.fn(),
    sign: jest.fn(() => 'signed-token')
}));

// ================================================================
// EXPORTAR TOKENS
// ================================================================
global.__TEST_TOKENS__ = {
    USER_TOKEN: MOCK_USER_TOKEN,
    ADMIN_TOKEN: MOCK_ADMIN_TOKEN
};

global.__TEST_USERS__ = {
    mockUser,
    mockAdmin
};

// Limpiar después de cada test
afterEach(() => {
    jest.clearAllMocks();
});

// Cerrar conexiones después de todos los tests
afterAll(async () => {
    jest.restoreAllMocks();
});