const router = require('express').Router({ mergeParams: true });
const { body, param } = require('express-validator');
const { validate } = require('../../../../../shared/infrastructure/middlewares/error.middleware');
const ctrl = require('../controllers/incidencia.controller');

router.get('/', ctrl.getByEnvio);

router.get('/:id',
  param('id').isUUID(), validate,
  ctrl.getById
);

router.post('/',
  body('Descripcion').notEmpty().withMessage('Descripcion es requerida.'),
  body('IdTipoIncidencia').isUUID(),
  body('IdEstadoIncidencia').isUUID(),
  validate,
  ctrl.create
);

router.patch('/:id/resolver',
  param('id').isUUID(),
  body('Resolucion').notEmpty(),
  body('IdEstadoIncidencia').isUUID(),
  validate,
  ctrl.resolver
);

router.delete('/:id',
  param('id').isUUID(), validate,
  ctrl.remove
);

module.exports = router;
