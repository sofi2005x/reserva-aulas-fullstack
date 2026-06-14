// jest.config.js
module.exports = {
    testEnvironment: 'node',
    roots: ['<rootDir>/tests'],
    moduleFileExtensions: ['js', 'json'],
    testMatch: ['**/?(*.)+(spec|test).js'],
    testTimeout: 10000,
    
    transform: {
        '^.+\\.js$': 'babel-jest'
    },
    
    transformIgnorePatterns: [
        'node_modules/(?!(jwks-rsa|jose)/)'
    ],
    
    // Desactivar cobertura para pruebas rápidas (opcional)
    collectCoverage: false,
    
    setupFilesAfterEnv: ['<rootDir>/tests/setup.js'],
    verbose: false,  // Cambiar a false para menos logs
    
    // Silenciar logs de Sequelize
    silent: true,
    
    // No mostrar logs de console
    reporters: ['default']
};