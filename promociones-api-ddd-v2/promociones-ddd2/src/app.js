require('dotenv').config();

const express      = require('express');
const helmet       = require('helmet');
const cors         = require('cors');
const morgan       = require('morgan');
const rateLimit    = require('express-rate-limit');
const swaggerUi    = require('swagger-ui-express');

const swaggerSpec  = require('./swagger/swagger.config');
const apiKeyAuth   = require('./shared/infrastructure/apiKeyAuth');
const errorHandler = require('./shared/infrastructure/errorHandler');

const promocionRoutes    = require('./modules/promocion/infrastructure/http/routes/promocion.routes');
const cuponRoutes        = require('./modules/cupon/infrastructure/http/routes/cupon.routes');
const usoPromocionRoutes = require('./modules/usoPromocion/infrastructure/http/routes/usoPromocion.routes');
const cuponClienteRoutes = require('./modules/cuponCliente/infrastructure/http/routes/cuponCliente.routes');

const app = express();

// ── Seguridad & utilidades ────────────────────────────────────────────────────
app.use(helmet());
app.use(cors());
app.use(morgan('combined'));
app.use(express.json());

// Rate limiting global: 200 req / 15 min por IP
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 200,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: 'Demasiadas solicitudes. Intenta más tarde.' },
  })
);

// ── Health check (sin auth) ───────────────────────────────────────────────────
app.get('/health', (_req, res) =>
  res.json({ success: true, status: 'ok', timestamp: new Date().toISOString() })
);

// ── Swagger UI (sin auth) ─────────────────────────────────────────────────────
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customSiteTitle: 'Promociones API',
}));

// ── Rutas protegidas ──────────────────────────────────────────────────────────
const v1 = express.Router();
v1.use(apiKeyAuth);

v1.use('/promociones',    promocionRoutes);
v1.use('/cupones',        cuponRoutes);
v1.use('/usos',           usoPromocionRoutes);
v1.use('/cupon-clientes', cuponClienteRoutes);

app.use('/api/v1', v1);

// ── 404 ───────────────────────────────────────────────────────────────────────
app.use((_req, res) =>
  res.status(404).json({ success: false, message: 'Ruta no encontrada.' })
);

// ── Error handler global ──────────────────────────────────────────────────────
app.use(errorHandler);

module.exports = app;
