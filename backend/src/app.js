// imports librerías varias
const cors = require('cors');           // Enables Cross-Origin Resource Sharing
const express = require('express');     // Web framework
require('dotenv').config();             // Loads environment variables from .env file
const sequelize = require('./core/config/db.js');    // conexion con base de datos

// Semilla js para agregar datos fake
const semilla = require('./core/semillas/semilla.js')

// AUTH MIDDLEWARES
const AuthMiddleware = require('./auth/middleware/authMiddleware');

// CORE MIDDLEWARES
const logger = require('./core/middlewares/logger');          // HTTP request logging
const errorHandler = require('./core/middlewares/errorHandler.js'); // Global error handler

// INITIALIZE EXPRESS APP
const app = express();

// CORS CONFIGURATION    -  Allows any origin to access the API (default behavior)
// app.use(cors({ origin: 'https://myfrontend.com' }));
app.use(cors());

// GLOBAL MIDDLEWARES (applied to every request)
app.use(express.json());      // Parses incoming JSON request bodies into req.body
app.use(logger);              // Logs request method, URL, status, and response time


// ================================================================
// RUTAS IMPORTADAS
// ================================================================

// AUTH MODULE
const authRoutes = require('./auth/routes/authRoutes.js');
const authTestRoutes = require('./auth/routes/testAuthRoutes');
const userRoutes = require('./auth/routes/userRoutes');
app.use(authRoutes);
app.use(authTestRoutes);
app.use(userRoutes);


// AULAS MODULE
const aulaRoutes = require('./aulas/routes/aulasRoutes');
app.use('/api/v1/aulas', 
    AuthMiddleware.authenticate,
    aulaRoutes);

// definicion de endpoints y sus middlewares esta en su archivo de routes.
const reservaRoutes = require('./aulas/routes/reservaRoutes');
app.use(reservaRoutes);

const historialReservaRoutes = require('./aulas/routes/historialReservasRoutes');
app.use('/api/v1/historial-reservas', 
    AuthMiddleware.authenticate,
    historialReservaRoutes);



// SETEO ERROR HANDLER
app.use(errorHandler);


// TODO: Crear un endpoint catch-all para manejar cualquier ruta no definida o pasar como error.
/* app.all('*', (req, res, next) => {
    // ... tu lógica después
}); */

/**
 * Inicializa la conexión a la base de datos y arranca el servidor Express.
 * * @async
 * @function startServer
 * @returns {Promise<void>}
 */
async function startServer() {
    try {
        // Paso 1: Verificar la conexión a la base de datos
        // Lanza un error si la conexión falla
        await sequelize.authenticate();
        console.log('-- Conexión a la base de datos establecida con éxito');

        // Paso 2: Sincronizar el esquema de la base de datos con los modelos de Sequelize
        // Opciones para las estrategias de sincronización (ver comentarios abajo):
        
        // Opción 1: Crea las tablas solo si no existen (SEGURO para producción)
        await sequelize.sync();
        
        // Opción 2: Fuerza la recreación - ¡ELIMINA (DROP) todas las tablas primero! (SOLO DESARROLLO)
        // ADVERTENCIA: ¡Esto borra TODOS los datos existentes!
        // await sequelize.sync({ force: true });
        
        // Opción 3: Alteración inteligente - añade nuevas columnas sin borrar datos (ACTUAL)
        // Ideal para desarrollo activo donde agregas campos a los modelos continuamente
        // await sequelize.sync({ alter: true });
        
        semilla.seedAll();
        console.log('-- Esquema de la base de datos sincronizado');

        // Paso 4: Iniciar el servidor HTTP
        const PORT = process.env.PORT || 3000;
        app.listen(PORT, () => {
            console.log(`Servidor ejecutándose en http://localhost:${PORT}`);
            console.log(`Entorno: ${process.env.NODE_ENV || 'development'}`);
        });
        
    } catch (error) {
        // Registrar cualquier error fatal que impida que el servidor se inicie
        console.error('❌ Error al iniciar el servidor:', error.message);
        console.error(error);
        // Salir del proceso con código de fallo (opcional)
        // process.exit(1); 
    }
}

// INICIAR LA APLICACIÓN
startServer();

// EXPORTACIONES (para fines de pruebas/testing)
module.exports = { app };
