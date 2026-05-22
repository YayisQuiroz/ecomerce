const router = require('express').Router();
const ctrl   = require('../controllers/cupon.controller');

/**
 * @swagger
 * tags:
 *   name: Cupones
 *   description: Gestión y validación de cupones
 */

/**
 * @swagger
 * /cupones:
 *   get:
 *     summary: Listar cupones (paginado)
 *     tags: [Cupones]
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
 *     responses:
 *       200:
 *         description: Lista de cupones
 */
router.get('/', ctrl.getAll);

/**
 * @swagger
 * /cupones/validar:
 *   get:
 *     summary: Validar un cupón para un cliente
 *     tags: [Cupones]
 *     parameters:
 *       - in: query
 *         name: codigo
 *         required: true
 *         schema: { type: string }
 *         description: Código del cupón (ej. VERANO25)
 *       - in: query
 *         name: idCliente
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Cupón válido con detalle de la promoción
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       422:
 *         description: Cupón vencido o sin usos disponibles
 */
router.get('/validar', ctrl.validar);

/**
 * @swagger
 * /cupones/{id}:
 *   get:
 *     summary: Obtener cupón por ID
 *     tags: [Cupones]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Detalle del cupón
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.get('/:id', ctrl.getById);

/**
 * @swagger
 * /cupones:
 *   post:
 *     summary: Crear cupón
 *     tags: [Cupones]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             allOf:
 *               - $ref: '#/components/schemas/Cupon'
 *               - type: object
 *                 required: [Codigo, IdUsuarioCrea, IdCuponCliente, IdPromocion]
 *     responses:
 *       201:
 *         description: Cupón creado
 */
router.post('/', ctrl.create);

/**
 * @swagger
 * /cupones/{id}:
 *   patch:
 *     summary: Actualizar cupón (estatus / límite de usos)
 *     tags: [Cupones]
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
 *             properties:
 *               Estatus:           { type: integer }
 *               LimiteUsos:        { type: integer }
 *               IdUsuarioModifica: { type: integer }
 *     responses:
 *       200:
 *         description: Cupón actualizado
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.patch('/:id', ctrl.update);

/**
 * @swagger
 * /cupones/{id}:
 *   delete:
 *     summary: Eliminar (desactivar) un cupón
 *     tags: [Cupones]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Cupón eliminado
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.delete('/:id', ctrl.remove);

/**
 * @swagger
 * /cupones/{id}/clientes:
 *   get:
 *     summary: Listar clientes que tienen asignado un cupón
 *     tags: [Cupones]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 20 }
 *     responses:
 *       200:
 *         description: Lista de clientes con este cupón
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.get('/:id/clientes', ctrl.getClientes);

module.exports = router;
