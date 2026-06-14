// routes/aulaRoutes.js
const express = require('express');
const router = express.Router();
const aulaController = require('../controllers/aulaController');
const AuthMiddleware = require('../../auth/middleware/authMiddleware');
const { validateNumericId } = require('../../core/middlewares/validateID');

// GET /api/aulas - Obtener todas las aulas
router.get('/', aulaController.getAllAulas);


// GET /api/aulas/:id - Obtener una aula por ID
router.get('/:id', 
    AuthMiddleware.authenticate,
    validateNumericId(),
aulaController.getAulaById);

// POST /api/aulas - Crear una nueva aula
router.post('/',
    AuthMiddleware.authenticate,
    AuthMiddleware.authorize(['admin']),  // Solo admin puede crear aulas
     aulaController.createAula);

// PUT /api/aulas/:id - Actualizar una aula
router.put('/:id',
    AuthMiddleware.authenticate,
    AuthMiddleware.authorize(['admin']),  // Solo admin puede actualizar aulas
    validateNumericId(),
    aulaController.updateAula);

// DELETE /api/aulas/:id - Eliminar una aula
//router.delete('/:id', aulaController.deleteAula);

module.exports = router;