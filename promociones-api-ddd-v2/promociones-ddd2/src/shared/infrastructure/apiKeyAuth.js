/**
 * Middleware de autenticación por API Key.
 * El cliente debe enviar el header:  X-API-Key: <key>
 */
function apiKeyAuth(req, res, next) {
  const clientKey = req.headers['x-api-key'];

  if (!clientKey) {
    return res.status(401).json({
      success: false,
      message: 'Se requiere el header X-API-Key.',
    });
  }

  const validKeys = (process.env.API_KEYS || '')
    .split(',')
    .map((k) => k.trim())
    .filter(Boolean);

  if (!validKeys.includes(clientKey)) {
    return res.status(403).json({
      success: false,
      message: 'API Key inválida o sin permisos.',
    });
  }

  next();
}

module.exports = apiKeyAuth;
