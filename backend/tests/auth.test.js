// tests/auth.test.js
const request = require('supertest');
const app = require('../src/app');

const { USER_TOKEN } = global.__TEST_TOKENS__ || { USER_TOKEN: 'mock-user-token-123' };

describe('🧪 Autenticación', () => {
    
    describe('GET /api/v1/auth/perfil', () => {
        it('✅ Debería obtener perfil con token válido', async () => {
            const response = await request(app)
                .get('/api/v1/auth/perfil')
                .set('Authorization', `Bearer ${USER_TOKEN}`);
            
            expect(response.status).toBe(200);
            expect(response.body.success).toBe(true);
        });

        it('❌ Debería fallar sin token', async () => {
            const response = await request(app)
                .get('/api/v1/auth/perfil');
            
            expect(response.status).toBe(401);
        });

        it('❌ Debería fallar con token inválido', async () => {
            const response = await request(app)
                .get('/api/v1/auth/perfil')
                .set('Authorization', 'Bearer token_invalido');
            
            expect(response.status).toBe(401);
        });
    });
});