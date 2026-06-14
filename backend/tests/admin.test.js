// tests/admin.test.js
const request = require('supertest');
const app = require('../src/app');

const { USER_TOKEN, ADMIN_TOKEN } = global.__TEST_TOKENS__ || { 
    USER_TOKEN: 'mock-user-token-123', 
    ADMIN_TOKEN: 'mock-admin-token-456' 
};

describe('🧪 Panel Administrador', () => {
    
    describe('GET /api/v1/usuarios', () => {
        it('✅ Admin debería listar usuarios', async () => {
            const response = await request(app)
                .get('/api/v1/usuarios')
                .set('Authorization', `Bearer ${ADMIN_TOKEN}`);
            
            expect(response.status).toBe(200);
            expect(response.body.success).toBe(true);
        });

        it('❌ Usuario normal NO debería listar usuarios', async () => {
            const response = await request(app)
                .get('/api/v1/usuarios')
                .set('Authorization', `Bearer ${USER_TOKEN}`);
            
            expect(response.status).toBe(403);
        });
    });
});