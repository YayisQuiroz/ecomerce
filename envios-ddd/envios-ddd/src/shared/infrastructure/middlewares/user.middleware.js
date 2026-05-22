/**
 * El API Gateway ya validó el JWT.
 * Aquí solo extraemos el IdUsuario del header x-user-id.
 */
function userMiddleware(req, res, next) {
  const userId = req.headers['x-user-id'];
  if (!userId || isNaN(parseInt(userId))) {
    return res.status(401).json({ error: 'Header x-user-id requerido y debe ser numérico.' });
  }
  req.userId = parseInt(userId);
  next();
}

module.exports = userMiddleware;
