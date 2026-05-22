const router  = require('express').Router();
const ctrl    = require('../controllers/promocion.controller');
const ppCtrl  = require('../../../../../productoPromocion/infrastructure/http/controllers/productoPromocion.controller');

/**
 * @swagger
 * tags:
 *   name: Promociones
 *   description: CRUD de promociones y sus productos aplicables
 */

/**
 * @swagger
 * /promociones:
 *   get:
 *     summary: Listar promociones (paginado)
 *     tags: [Promociones]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 20 }
 *       - in: query
 *         name: estatus
 *         schema: { type: integer }
 *         description: Filtra por estatus (0=inactivo, 1=activo)
 *     responses:
 *       200:
 *         description: Lista paginada de promociones
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
router.get('/', ctrl.getAll);

/**
 * @swagger
 * /promociones/{id}:
 *   get:
 *     summary: Obtener promoción por ID (incluye productos)
 *     tags: [Promociones]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Detalle de la promoción
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.get('/:id', ctrl.getById);

/**
 * @swagger
 * /promociones:
 *   post:
 *     summary: Crear promoción (con productos opcionales)
 *     tags: [Promociones]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             allOf:
 *               - $ref: '#/components/schemas/Promocion'
 *               - type: object
 *                 required: [ValorDescuento, FechaInicio, FechaFin, IdUsuarioCrea, IdTipoPromocion]
 *                 properties:
 *                   productos:
 *                     type: array
 *                     description: Productos/categorías/marcas a las que aplica
 *                     items:
 *                       type: object
 *                       properties:
 *                         IdProducto:  { type: integer }
 *                         IdCategoria: { type: integer }
 *                         IdMarca:     { type: integer }
 *     responses:
 *       201:
 *         description: Promoción creada
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 */
router.post('/', ctrl.create);

/**
 * @swagger
 * /promociones/{id}:
 *   patch:
 *     summary: Actualizar campos de una promoción
 *     tags: [Promociones]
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
 *             $ref: '#/components/schemas/Promocion'
 *     responses:
 *       200:
 *         description: Promoción actualizada
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.patch('/:id', ctrl.update);

/**
 * @swagger
 * /promociones/{id}:
 *   delete:
 *     summary: Eliminar promoción
 *     tags: [Promociones]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Promoción eliminada
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.delete('/:id', ctrl.remove);

// ── Historial de usos de una promoción ───────────────────────────────────────
/**
 * @swagger
 * /promociones/{id}/usos:
 *   get:
 *     summary: Historial de usos de una promoción específica
 *     tags: [Promociones]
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
 *         description: Historial paginado de usos
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.get('/:id/usos', ctrl.getUsos);

// ── Productos aplicables a una promoción ──────────────────────────────────────
/**
 * @swagger
 * /promociones/{id}/productos:
 *   get:
 *     summary: Listar productos/categorías/marcas de una promoción
 *     tags: [Promociones]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Lista de productos aplicables
 */
router.get('/:id/productos', ppCtrl.getByPromocion);

/**
 * @swagger
 * /promociones/{id}/productos:
 *   post:
 *     summary: Agregar producto/categoría/marca a una promoción
 *     tags: [Promociones]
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
 *             required: [IdUsuarioCrea]
 *             properties:
 *               IdProducto:    { type: integer, nullable: true }
 *               IdCategoria:   { type: integer, nullable: true }
 *               IdMarca:       { type: integer, nullable: true }
 *               IdUsuarioCrea: { type: integer }
 *     responses:
 *       201:
 *         description: Producto agregado a la promoción
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.post('/:id/productos', ppCtrl.addToPromocion);

/**
 * @swagger
 * /promociones/{id}/productos/{ppId}:
 *   delete:
 *     summary: Quitar un producto/categoría/marca de una promoción
 *     tags: [Promociones]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *       - in: path
 *         name: ppId
 *         required: true
 *         schema: { type: integer }
 *         description: ID del registro ProductoPromocion
 *     responses:
 *       200:
 *         description: Producto eliminado de la promoción
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.delete('/:id/productos/:ppId', ppCtrl.removeFromPromocion);

// ── Aplicar promoción en checkout (validar + registrar en un paso) ─────────────
/**
 * @swagger
 * /promociones/aplicar:
 *   post:
 *     summary: Validar y aplicar una promoción durante el checkout
 *     description: |
 *       Flujo completo de checkout:
 *       1. Verifica que la promoción esté activa y dentro de vigencia
 *       2. Valida el cupón si se envía (vigencia, límite global y por cliente)
 *       3. Verifica que el cliente no haya superado su límite de usos
 *       4. Verifica MontoMinimo
 *       5. Registra el UsoPromocion e incrementa el contador del cupón
 *     tags: [Promociones]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [IdPromocion, IdCliente, IdOrden, MontoOriginal, IdUsuarioCrea]
 *             properties:
 *               IdPromocion:   { type: integer }
 *               IdCliente:     { type: integer }
 *               IdOrden:       { type: integer }
 *               MontoOriginal: { type: number }
 *               CodigoCupon:   { type: string, description: 'Opcional. Código del cupón a aplicar' }
 *               Canal:         { type: string, enum: [WEB, APP, TIENDA, CALL_CENTER] }
 *               IdUsuarioCrea: { type: integer }
 *     responses:
 *       201:
 *         description: Promoción aplicada. Devuelve montos y el registro de UsoPromocion creado.
 *       422:
 *         description: Validación fallida (promo inactiva, cupón inválido, monto insuficiente, etc.)
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.post('/aplicar', ctrl.aplicar);

module.exports = router;
