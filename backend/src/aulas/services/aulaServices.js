const AppError = require('../../core/utils/AppError');
const Aula = require('../models/Aula');
const { Op } = require('sequelize');

class AulaService {
  static async getAllAulas(filtros = {}) {
    try {
      // Construir objeto WHERE dinámico
      const where = {};
      
      // Filtro por capacidad mínima
      if (filtros.capacidad_min) {
        where.capacidad = {
          [Op.gte]: filtros.capacidad_min // Mayor o igual que
        };
      }
      
      // Filtro por capacidad máxima
      if (filtros.capacidad_max) {
        where.capacidad = {
          ...where.capacidad,
          [Op.lte]: filtros.capacidad_max // Menor o igual que
        };
      }
      
      // Filtro por ubicación (búsqueda parcial, case insensitive)
      if (filtros.ubicacion) {
        where.ubicacion = {
          [Op.like]: `%${filtros.ubicacion}%` // Búsqueda parcial
        };
      }
      
      // Filtro por estado activa
      if (filtros.activa !== undefined) {
        where.activa = filtros.activa;
      }
      
      const aulas = await Aula.findAll({
        where,
        order: [['createdAt', 'DESC']]
      });
      
      return aulas;
    } catch (error) {
      throw new AppError(`Error al obtener las aulas: ${error.message}`, 500);
    }
  }

  static async getAulaById(id) {
    try {
      const aula = await Aula.findByPk(id);
      if (!aula) {
        throw new AppError('Aula no encontrada', 404);
      }
      return aula;

    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(`Error al obtener el aula: ${error.message}`, 500);
    }
  }

  static async createAula(data) {
    try {
      const existingAula = await Aula.findByPk(data.id);
      if (existingAula) {
        throw new AppError('Ya existe un aula con ese ID', 400);
      }
      
      const aula = await Aula.create(data);
      return aula;
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(`Error al crear el aula: ${error.message}`, 500);
    }
  }

  static async updateAula(id, data) {
    try {
      const aula = await Aula.findByPk(id);
      if (!aula) {
        throw new AppError('Aula no encontrada', 404);
      }
      await aula.update(data);
      return aula;
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(`Error al actualizar el aula: ${error.message}`, 500);
    }
  }

  static async deleteAula(id) {
    try {
      const aula = await Aula.findByPk(id);
      if (!aula) {
        throw new AppError('Aula no encontrada', 404);
      }
      await aula.destroy();
      return true;

    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(`Error al eliminar el aula: ${error.message}`, 500);
    }
  }


    // Validar que el aula existe
    static async validateExistence(aulaId) {
        try {
            const aula = await Aula.findByPk(aulaId);
            if (!aula) {
                throw new AppError('El aula especificada no existe', 400);
            }
            return aula;
        } catch (error) {
            if (error instanceof AppError) throw error;
            throw new AppError(`Error validando existencia del aula: ${error.message}`, 500);
        }
    }

  // Validar que la cantidad de personas no exceda la capacidad del aula
  static async validateCapacity(aula, cantidadPersonas) {
    try {
      if (aula.capacidad < cantidadPersonas) {
        throw new AppError(`La cantidad de personas (${cantidadPersonas}) excede la capacidad del aula (${aula.capacidad})`, 400);
      }
      return true;
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(`Error validando capacidad del aula: ${error.message}`, 500);
    }
  }

  // Validar que el aula está activa
  static async validateActive(aula) {
    try {
      if (!aula.activa) {
        throw new AppError('El aula no está activa para realizar reservas', 400);
      }
      return true;
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(`Error validando estado del aula: ${error.message}`, 500);
    }
  }

  // Validar que la reserva está dentro del horario laborable del aula
  static async validateWorkingHours(aula, fechaInicio, fechaFin) {
    try {
      const inicio = new Date(fechaInicio);
      const fin = new Date(fechaFin);
      
      const horaInicio = inicio.getHours();
      const horaFin = fin.getHours();
      
      // Validar que la hora de inicio esté dentro del horario laborable
      if (horaInicio < aula.horaInicio || horaInicio >= aula.horaFin) {
        throw new AppError(
          `La reserva debe empezar entre las ${aula.horaInicio}:00 y las ${aula.horaFin}:00 horas. Hora de inicio: ${horaInicio}:00`,
          400
        );
      }
      
      // Validar que la hora de fin esté dentro del horario laborable
      if (horaFin > aula.horaFin || horaFin < aula.horaInicio) {
        throw new AppError(
          `La reserva debe terminar entre las ${aula.horaInicio}:00 y las ${aula.horaFin}:00 horas. Hora de fin: ${horaFin}:00`,
          400
        );
      }
      
      return true;
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(`Error validando horario laborable: ${error.message}`, 500);
    }
  }

}

module.exports = AulaService;