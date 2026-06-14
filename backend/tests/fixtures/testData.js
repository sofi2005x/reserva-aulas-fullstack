// tests/fixtures/testData.js
const usuariosPrueba = {
    userExistente: {
        email: 'user_dos_uno@gmail.com',
        password: 'clave1234',
        id: '08bcf2f2-6cc4-4036-b436-c0b71e40818a'
    },
    adminExistente: {
        email: 'admin_dos_uno@gmail.com',
        password: 'clave1234',
        id: '3513b931-bff3-4190-8781-c242c30314e2'
    }
};

const reservasPrueba = {
    reservaValida: {
        aulaId: 1,
        fechaInicio: new Date(Date.now() + 86400000).toISOString(),
        fechaFin: new Date(Date.now() + 172800000).toISOString(),
        cantidadPersonas: 20,
        motivo: 'Clase de prueba',
        observaciones: 'Reserva de prueba'
    },
    reservaCapacidadExcedida: {
        aulaId: 1,
        fechaInicio: new Date(Date.now() + 86400000).toISOString(),
        fechaFin: new Date(Date.now() + 172800000).toISOString(),
        cantidadPersonas: 100,
        motivo: 'Demasiadas personas'
    }
};

module.exports = { usuariosPrueba, reservasPrueba };