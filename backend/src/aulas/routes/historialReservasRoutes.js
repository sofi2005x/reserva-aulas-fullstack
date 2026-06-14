const express = require('express');
const router = express.Router();
const HistorialReservaController = require('../controllers/historialReservasController');
const AuthMiddleware = require('../../auth/middleware/authMiddleware');
const { validateNumericId } = require('../../core/middlewares/validateID');

router.get('/',
    AuthMiddleware.authenticate,
    AuthMiddleware.authorize(['admin']),
    HistorialReservaController.getAll);



router.get('/:id', 
    AuthMiddleware.authenticate,
    AuthMiddleware.authorize(['admin']),
    validateNumericId('id'),
    HistorialReservaController.getById);

//router.post('/', HistorialReservaController.create);

//router.put('/:id', HistorialReservaController.update);

//router.delete('/:id', HistorialReservaController.delete);

router.get('/reserva/:reservaId',
        AuthMiddleware.authenticate,
        AuthMiddleware.authorize(['admin']),
        validateNumericId('reservaId'),
        HistorialReservaController.obtenerTodoElHistorialPorReservaId);



module.exports = router;