const router = require('express').Router();
const ctrl   = require('../controllers/usoPromocion.controller');

/**
 * @swagger
 * tags:
 *   name: Usos
 *   description: Registro e historial de usos de promociones
 */

/**
 * @swagger
 * /usos:
 *   get:
 *     summary: Listar usos de promociones (paginado)
 *     tags: [Usos]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 20 }
 *       - in: query
 *         name: idPromocion
 *         schema: { type: integer }
 *       - in: query
 *         name: idCliente
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Historial de usos
 */
router.get('/', ctrl.getAll);

/**
 * @swagger
 * /usos/{id}:
 *   get:
 *     summary: Obtener uso por ID
 *     tags: [Usos]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Detalle del uso
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.get('/:id', ctrl.getById);

/**
 * @swagger
 * /usos:
 *   post:
 *     summary: Registrar uso de una promoción en una orden
 *     tags: [Usos]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             allOf:
 *               - $ref: '#/components/schemas/UsoPromocion'
 *               - type: object
 *                 required: [MontoOriginal, MontoDescuento, MontoFinal, FechaAplicacion,
 *                            IdUsuarioCrea, IdPromocion, IdCliente, IdOrden]
 *     responses:
 *       201:
 *         description: Uso registrado. Si incluye IdCupon, incrementa su contador automáticamente.
 */
router.post('/', ctrl.registrar);

/**
 * @swagger
 * /usos/{id}/anular:
 *   patch:
 *     summary: Anular un uso de promoción (revierte el descuento y el contador del cupón)
 *     tags: [Usos]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [IdUsuarioModifica]
 *             properties:
 *               IdUsuarioModifica: { type: integer }
 *     responses:
 *       200:
 *         description: Uso anulado. El contador del cupón se decrementa automáticamente.
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       409:
 *         description: El uso ya estaba anulado
 */
router.patch('/:id/anular', ctrl.anular);

module.exports = router;
