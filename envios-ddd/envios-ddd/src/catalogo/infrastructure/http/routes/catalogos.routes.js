const router = require('express').Router();
const { body, param } = require('express-validator');
const { validate } = require('../../../../shared/infrastructure/middlewares/error.middleware');
const makeCatalogoController = require('../controllers/catalogo.controller');

// ── Instancias de controller por catálogo ─────────────────────
const tipoEnvio       = makeCatalogoController('TipoEnvio');
const tipoIncidencia  = makeCatalogoController('TipoIncidencia');
const estadoIncidencia = makeCatalogoController('EstadoIncidencia');
const estadoEnvio     = makeCatalogoController('EstadoEnvio');
const tipoPaquete     = makeCatalogoController('TipoPaquete');
const tipoRastreo     = makeCatalogoController('TipoRastreo');
const estadoEvento    = makeCatalogoController('EstadoEvento');
const transportista   = makeCatalogoController('Transportista', ['Nombre', 'UrlRastreo']);

// ── Helpers ───────────────────────────────────────────────────
const uuidParam = param('id').isUUID().withMessage('Id debe ser UUID válido.');
const descBody  = body('Descripcion').optional().isString();

function crudRoutes(router, ctrl, extraBodyValidators = []) {
  router.get('/', ctrl.getAll);
  router.get('/:id', uuidParam, validate, ctrl.getById);
  router.post('/',
    body('Descripcion').notEmpty(), ...extraBodyValidators, validate, ctrl.create
  );
  router.put('/:id', uuidParam, descBody, ...extraBodyValidators, validate, ctrl.update);
  router.delete('/:id', uuidParam, validate, ctrl.remove);
}

// ── Registro de rutas ─────────────────────────────────────────
const tipoEnvioRouter = require('express').Router();
crudRoutes(tipoEnvioRouter, tipoEnvio);

const tipoIncidenciaRouter = require('express').Router();
crudRoutes(tipoIncidenciaRouter, tipoIncidencia);

const estadoIncidenciaRouter = require('express').Router();
crudRoutes(estadoIncidenciaRouter, estadoIncidencia);

const estadoEnvioRouter = require('express').Router();
crudRoutes(estadoEnvioRouter, estadoEnvio);

const tipoPaqueteRouter = require('express').Router();
crudRoutes(tipoPaqueteRouter, tipoPaquete);

const tipoRastreoRouter = require('express').Router();
crudRoutes(tipoRastreoRouter, tipoRastreo);

const estadoEventoRouter = require('express').Router();
crudRoutes(estadoEventoRouter, estadoEvento);

const transportistaRouter = require('express').Router();
crudRoutes(transportistaRouter, transportista, [
  body('Nombre').optional().isString(),
  body('UrlRastreo').optional().isURL(),
]);

router.use('/tipo-envio',        tipoEnvioRouter);
router.use('/tipo-incidencia',   tipoIncidenciaRouter);
router.use('/estado-incidencia', estadoIncidenciaRouter);
router.use('/estado-envio',      estadoEnvioRouter);
router.use('/tipo-paquete',      tipoPaqueteRouter);
router.use('/tipo-rastreo',      tipoRastreoRouter);
router.use('/estado-evento',     estadoEventoRouter);
router.use('/transportistas',    transportistaRouter);

module.exports = router;
