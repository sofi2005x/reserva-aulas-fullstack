// controllers/aulaController.js
const AulaService = require('../services/aulaServices');

class AulaController {

  static async getAllAulas(req, res, next) {
    try {
      // Extraer parámetros de consulta (query params)
      const { capacidad_min, capacidad_max, ubicacion, activa } = req.query;
      
      // Construir objeto de filtros
      const filtros = {};
      
      if (capacidad_min) filtros.capacidad_min = parseInt(capacidad_min);
      if (capacidad_max) filtros.capacidad_max = parseInt(capacidad_max);
      if (ubicacion) filtros.ubicacion = ubicacion;
      if (activa !== undefined) filtros.activa = activa === 'true'; // Convertir a booleano
      
      const aulas = await AulaService.getAllAulas(filtros);
      
      res.status(200).json({
        success: true,
        data: aulas,
        filtros_aplicados: filtros, // Opcional: para debug
        total: aulas.length
      });
    } catch (error) {
      next(error);
    }
  }

  static async getAulaById(req, res, next) {
    try {
      const { id } = req.params;
      const aula = await AulaService.getAulaById(id);
      res.status(200).json({
        success: true,
        data: aula,
      });
    } catch (error) {
      next(error);
    }
  }

  static async createAula(req, res, next) {
    try {
      const aula = await AulaService.createAula(req.body);
      res.status(201).json({
        success: true,
        message: 'Aula creada correctamente',
        data: aula,
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateAula(req, res, next) {
    try {
      const { id } = req.params;
      const aula = await AulaService.updateAula(id, req.body);
      res.status(200).json({
        success: true,
        message: 'Aula actualizada correctamente',
        data: aula,
      });
    } catch (error) {
      next(error);
    }
  }

  static async deleteAula(req, res, next) {
    try {
      const { id } = req.params;
      const result = await AulaService.deleteAula(id);
      res.status(200).json({
        success: true,
        message: 'Aula eliminada correctamente',
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = AulaController;