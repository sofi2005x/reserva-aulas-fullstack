const AppError = require('../../core/utils/AppError'); // Ajusta la ruta según tu estructura

/**
 * Middleware para validar que un parámetro sea un número válido
 * @param {string} paramName - Nombre del parámetro a validar (ej: 'id', 'reservaId')
 * @returns {Function} Middleware de Express
 */
const validateNumericId = (paramName) => {
    return (req, res, next) => {
        const id = req.params[paramName];
        
        // Verificar que exista
        if (!id) {
            return next(new AppError(`El parámetro '${paramName}' es requerido`, 400));
        }
        
        // Verificar que sea un número
        const numericId = Number(id);
        if (isNaN(numericId) || !Number.isInteger(numericId) || numericId <= 0) {
            return next(new AppError(
                `El parámetro '${paramName}' debe ser un número entero positivo válido. Recibido: '${id}'`, 
                400
            ));
        }
        
        // Opcional: Convertir a número y guardar en req para usarlo después
        req.validatedParams = {
            ...req.validatedParams,
            [paramName]: numericId
        };
        
        next();
    };
};

module.exports = {
    validateNumericId,
};