const AppError = require('../utils/AppError');

function errorHandler(error, req, res, next) {
  let appError = error;

  if (error.type === 'entity.parse.failed') {
    appError = new AppError(400, 'JSON inválido');
  } else if (error.name === 'ValidationError' || error.name === 'CastError') {
    appError = new AppError(400, 'Datos de producto inválidos', {
      motivo: error.message
    });
  }

  const status = appError.statusCode || 500;
  if (status >= 500) {
    console.error(error);
  }

  res.status(status).json({
    ok: false,
    error: status === 500 ? 'Error interno del servidor' : appError.message,
    ...(appError.details ? { details: appError.details } : {})
  });
}

module.exports = errorHandler;
