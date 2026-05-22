// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  console.error('❌ Error no controlado:', err);

  const status = err.status || err.statusCode || 500;
  const message =
    process.env.NODE_ENV === 'production' && status === 500
      ? 'Error interno del servidor.'
      : err.message || 'Error interno del servidor.';

  res.status(status).json({ success: false, message });
}

module.exports = errorHandler;
