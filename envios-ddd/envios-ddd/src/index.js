require('dotenv').config();

const express   = require('express');
const cors      = require('cors');
const morgan    = require('morgan');
const swaggerUi = require('swagger-ui-express');
const YAML      = require('yamljs');
const path      = require('path');

const userMiddleware = require('./shared/infrastructure/middlewares/user.middleware');
const { errorHandler } = require('./shared/infrastructure/middlewares/error.middleware');

const catalogosRoutes     = require('./catalogo/infrastructure/http/routes/catalogos.routes');
const envioRoutes         = require('./envio/infrastructure/http/routes/envio.routes');
const rastreoEventoRoutes = require('./rastreoEvento/infrastructure/http/routes/rastreoEvento.routes');
const incidenciaRoutes    = require('./incidencia/infrastructure/http/routes/incidencia.routes');

const app  = express();
const PORT = process.env.PORT || 3000;

// ── Middleware global ──────────────────────────────────────────
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());

// ── Swagger UI ─────────────────────────────────────────────────
const swaggerDoc = YAML.load(path.join(__dirname, 'swagger.yaml'));
app.use('/api/v1/docs', swaggerUi.serve, swaggerUi.setup(swaggerDoc));

// ── Health check ───────────────────────────────────────────────
app.get('/health', (req, res) => res.json({ status: 'ok', timestamp: new Date() }));

// ── Rutas con autenticación de usuario ────────────────────────
app.use('/api/v1', userMiddleware);
app.use('/api/v1/catalogos',                        catalogosRoutes);
app.use('/api/v1/envios',                           envioRoutes);
app.use('/api/v1/envios/:idEnvio/rastreo',          rastreoEventoRoutes);
app.use('/api/v1/envios/:idEnvio/incidencias',      incidenciaRoutes);

// ── Error handler global ──────────────────────────────────────
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`🚀 Envíos API (DDD) corriendo en http://localhost:${PORT}`);
  console.log(`📖 Swagger UI en http://localhost:${PORT}/api/v1/docs`);
});

module.exports = app;
