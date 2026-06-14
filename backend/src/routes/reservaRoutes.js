const express = require('express');
const router = express.Router();
const ReservaController = require('../controllers/reservaController');

router.post('/', ReservaController.create);
router.get('/', ReservaController.getAll);
router.get('/:id', ReservaController.getById);
router.put('/:id', ReservaController.update);
router.delete('/:id', ReservaController.delete);
/* Edición general de la reserva (Fecha, horario, cantidad de personas, etc.)
router.put('/:id', authMiddleware, ReservasController.update);

// Cambios de estado rápidos mediante PATCH (Guardan registro en el historial)
router.patch('/:id/cancelar', authMiddleware, ReservasController.cancelar);
router.patch('/:id/aprobar', authMiddleware, ReservasController.aprobar);
router.patch('/:id/rechazar', authMiddleware, ReservasController.rechazar);*/

module.exports = router;
