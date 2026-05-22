const router = require('express').Router({ mergeParams: true });
const { body, param } = require('express-validator');
const { validate } = require('../../../../../shared/infrastructure/middlewares/error.middleware');
const ctrl = require('../controllers/rastreoEvento.controller');

router.get('/', ctrl.getByEnvio);
router.get('/:id', param('id').isUUID(), validate, ctrl.getById);

router.post('/',
  body('Descripcion').notEmpty(),
  body('FechaHora').isISO8601(),
  body('IdTipoRastreo').isUUID(),
  body('IdEstadoEvento').isUUID(),
  body('Responsable').optional().isString(),
  validate,
  ctrl.create
);

router.delete('/:id', param('id').isUUID(), validate, ctrl.remove);

module.exports = router;
