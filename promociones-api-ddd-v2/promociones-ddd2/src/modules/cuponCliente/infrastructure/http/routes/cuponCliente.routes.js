const router = require('express').Router();
const ctrl   = require('../controllers/cuponCliente.controller');

/**
 * @swagger
 * tags:
 *   name: CuponCliente
 *   description: Asignación de cupones a clientes
 */

/**
 * @swagger
 * /cupon-clientes:
 *   get:
 *     summary: Listar asignaciones de cupones (paginado)
 *     tags: [CuponCliente]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 20 }
 *       - in: query
 *         name: idCliente
 *         schema: { type: integer }
 *         description: Filtrar por cliente
 *       - in: query
 *         name: idCupon
 *         schema: { type: integer }
 *         description: Filtrar por cupón
 *     responses:
 *       200:
 *         description: Lista de asignaciones
 */
router.get('/', ctrl.getAll);

/**
 * @swagger
 * /cupon-clientes/{id}:
 *   get:
 *     summary: Obtener asignación por ID
 *     tags: [CuponCliente]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Detalle de la asignación
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.get('/:id', ctrl.getById);

/**
 * @swagger
 * /cupon-clientes:
 *   post:
 *     summary: Asignar un cupón a un cliente
 *     tags: [CuponCliente]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [IdCupon, IdCliente, IdUsuarioCrea]
 *             properties:
 *               IdCupon:       { type: integer }
 *               IdCliente:     { type: integer }
 *               IdUsuarioCrea: { type: integer }
 *               Estatus:       { type: integer, default: 1 }
 *     responses:
 *       201:
 *         description: Cupón asignado al cliente
 *       409:
 *         description: El cliente ya tiene el cupón asignado y activo
 */
router.post('/', ctrl.create);

/**
 * @swagger
 * /cupon-clientes/{id}:
 *   patch:
 *     summary: Activar o desactivar una asignación
 *     tags: [CuponCliente]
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
 *             required: [Estatus]
 *             properties:
 *               Estatus:           { type: integer, enum: [0, 1] }
 *               IdUsuarioModifica: { type: integer }
 *     responses:
 *       200:
 *         description: Asignación actualizada
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.patch('/:id', ctrl.updateEstatus);

/**
 * @swagger
 * /cupon-clientes/{id}:
 *   delete:
 *     summary: Eliminar asignación de cupón a cliente
 *     tags: [CuponCliente]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Asignación eliminada
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.delete('/:id', ctrl.remove);

module.exports = router;
