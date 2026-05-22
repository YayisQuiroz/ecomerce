const router  = require('express').Router();
const { body, param, query } = require('express-validator');
const { validate } = require('../../../../../shared/infrastructure/middlewares/error.middleware');
const ctrl = require('../controllers/envio.controller');

const uuidParam = param('id').isUUID().withMessage('Id debe ser UUID válido.');

router.get('/',
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('idEstado').optional().isUUID(),
  query('idTransportista').optional().isUUID(),
  validate,
  ctrl.getAll
);

router.get('/guia/:numeroGuia',
  param('numeroGuia').notEmpty(),
  validate,
  ctrl.getByNumeroGuia
);

router.get('/:id',
  uuidParam, validate,
  ctrl.getById
);

router.post('/',
  body('CostoEnvio').isDecimal().withMessage('CostoEnvio es requerido y debe ser decimal.'),
  body('IdOrden').isUUID().withMessage('IdOrden debe ser UUID.'),
  body('IdTipoPaquete').isUUID().withMessage('IdTipoPaquete debe ser UUID.'),
  body('IdTransportista').isUUID().withMessage('IdTransportista debe ser UUID.'),
  body('IdTipoEnvio').isUUID().withMessage('IdTipoEnvio debe ser UUID.'),
  body('IdEstadoEnvio').isUUID().withMessage('IdEstadoEnvio debe ser UUID.'),
  body('NumeroGuia').optional().isLength({ max: 50 }),
  body('Notas').optional().isString(),
  body('FechaEntregaReal').optional().isISO8601(),
  validate,
  ctrl.create
);

router.put('/:id',
  uuidParam,
  body('CostoEnvio').optional().isDecimal(),
  body('IdTipoPaquete').optional().isUUID(),
  body('IdTransportista').optional().isUUID(),
  body('IdTipoEnvio').optional().isUUID(),
  body('NumeroGuia').optional().isLength({ max: 50 }),
  body('FechaEntregaReal').optional().isISO8601(),
  validate,
  ctrl.update
);

router.patch('/:id/estado',
  uuidParam,
  body('IdEstadoEnvio').isUUID().withMessage('IdEstadoEnvio es requerido.'),
  body('FechaEntregaReal').optional().isISO8601(),
  validate,
  ctrl.cambiarEstado
);

router.delete('/:id',
  uuidParam, validate,
  ctrl.remove
);

module.exports = router;
