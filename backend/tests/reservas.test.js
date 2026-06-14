// tests/reservas.test.js
const request = require('supertest');
const app = require('../src/app');

const { USER_TOKEN } = global.__TEST_TOKENS__ || { USER_TOKEN: 'mock-user-token-123' };

describe('🧪 Reservas', () => {
    
    describe('POST /api/v1/reservas', () => {
        it('✅ Debería crear una reserva válida', async () => {
            const response = await request(app)
                .post('/api/v1/reservas')
                .set('Authorization', `Bearer ${USER_TOKEN}`)
                .send({
                    aulaId: 1,
                    fechaInicio: new Date(Date.now() + 86400000).toISOString(),
                    fechaFin: new Date(Date.now() + 172800000).toISOString(),
                    cantidadPersonas: 20,
                    motivo: 'Clase de prueba',
                    observaciones: 'Reserva de prueba'
                });
            
            expect(response.status).toBe(201);
            expect(response.body.success).toBe(true);
        });

        it('❌ Debería fallar sin autenticación', async () => {
            const response = await request(app)
                .post('/api/v1/reservas')
                .send({
                    aulaId: 1,
                    fechaInicio: new Date(Date.now() + 86400000).toISOString(),
                    fechaFin: new Date(Date.now() + 172800000).toISOString(),
                    cantidadPersonas: 20,
                    motivo: 'Clase de prueba'
                });
            
            expect(response.status).toBe(401);
        });
    });

    describe('GET /api/v1/reservas', () => {
        it('✅ Debería listar reservas con autenticación', async () => {
            const response = await request(app)
                .get('/api/v1/reservas')
                .set('Authorization', `Bearer ${USER_TOKEN}`);
            
            expect(response.status).toBe(200);
        });

        it('❌ Debería fallar sin autenticación', async () => {
            const response = await request(app)
                .get('/api/v1/reservas');
            
            expect(response.status).toBe(401);
        });
    });
});