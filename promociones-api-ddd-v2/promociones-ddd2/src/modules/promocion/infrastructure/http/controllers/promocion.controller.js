const Promocion    = require('../../repositories/promocion.model');
const ProductoPromocion = require('../../../../productoPromocion/infrastructure/repositories/productoPromocion.model');
const UsoPromocion = require('../../../../usoPromocion/infrastructure/repositories/usoPromocion.model');
const Cupon        = require('../../../../cupon/infrastructure/repositories/cupon.model');

exports.getAll = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, estatus } = req.query;
    const result = await Promocion.findAll({
      page: parseInt(page),
      limit: parseInt(limit),
      estatus: estatus !== undefined ? parseInt(estatus) : undefined,
    });
    res.json({ success: true, ...result });
  } catch (err) { next(err); }
};

exports.getById = async (req, res, next) => {
  try {
    const promo = await Promocion.findById(parseInt(req.params.id));
    if (!promo) return res.status(404).json({ success: false, message: 'Promoción no encontrada.' });

    const productos = await ProductoPromocion.findByPromocion(promo.Id);
    res.json({ success: true, data: { ...promo, productos } });
  } catch (err) { next(err); }
};

exports.create = async (req, res, next) => {
  try {
    const { productos, ...promoData } = req.body;
    const promo = await Promocion.create(promoData);

    let productosCreados = [];
    if (Array.isArray(productos) && productos.length) {
      productosCreados = await Promise.all(
        productos.map((p) =>
          ProductoPromocion.create({ ...p, IdPromocion: promo.Id, IdUsuarioCrea: promoData.IdUsuarioCrea })
        )
      );
    }

    res.status(201).json({ success: true, data: { ...promo, productos: productosCreados } });
  } catch (err) { next(err); }
};

exports.update = async (req, res, next) => {
  try {
    const promo = await Promocion.update(parseInt(req.params.id), req.body);
    if (!promo) return res.status(404).json({ success: false, message: 'Promoción no encontrada.' });
    res.json({ success: true, data: promo });
  } catch (err) { next(err); }
};

exports.remove = async (req, res, next) => {
  try {
    const deleted = await Promocion.remove(parseInt(req.params.id));
    if (!deleted) return res.status(404).json({ success: false, message: 'Promoción no encontrada.' });
    res.json({ success: true, message: 'Promoción eliminada.' });
  } catch (err) { next(err); }
};

// ── Historial de usos de una promoción ───────────────────────────────────────
exports.getUsos = async (req, res, next) => {
  try {
    const idPromocion = parseInt(req.params.id);
    const promo = await Promocion.findById(idPromocion);
    if (!promo) return res.status(404).json({ success: false, message: 'Promoción no encontrada.' });

    const { page = 1, limit = 20 } = req.query;
    const result = await UsoPromocion.findAll({
      page: parseInt(page),
      limit: parseInt(limit),
      idPromocion,
    });
    res.json({ success: true, ...result });
  } catch (err) { next(err); }
};

// ── Aplicar promoción en checkout ─────────────────────────────────────────────
exports.aplicar = async (req, res, next) => {
  try {
    const {
      IdPromocion, IdCliente, IdOrden,
      MontoOriginal, CodigoCupon, Canal, IdUsuarioCrea,
    } = req.body;

    // 1. Verificar que la promoción existe y está activa
    const promo = await Promocion.findById(IdPromocion);
    if (!promo) return res.status(404).json({ success: false, message: 'Promoción no encontrada.' });
    if (promo.Estatus !== 1) {
      return res.status(422).json({ success: false, message: 'La promoción no está activa.' });
    }

    // 2. Verificar vigencia
    const ahora = new Date();
    if (ahora < new Date(promo.FechaInicio) || ahora > new Date(promo.FechaFin)) {
      return res.status(422).json({ success: false, message: 'La promoción está fuera del período de vigencia.' });
    }

    // 3. Verificar monto mínimo
    if (MontoOriginal < promo.MontoMinimo) {
      return res.status(422).json({
        success: false,
        message: `El monto mínimo para esta promoción es $${promo.MontoMinimo}.`,
      });
    }

    // 4. Verificar límite de usos total de la promoción
    if (promo.LimiteUsosTotal !== null) {
      const totalUsos = await UsoPromocion.countUsosPorCliente(IdPromocion, null); // sin filtro cliente
      // Reusamos la función con consulta directa
      const { getPool, sql } = require('../../../../../../shared/infrastructure/database');
      const pool = await getPool();
      const totalResult = await pool.request()
        .input('IdPromocion', sql.Int, IdPromocion)
        .query('SELECT COUNT(*) AS total FROM UsoPromocion WHERE IdPromocion = @IdPromocion AND Estatus = 1');
      const totalUsosGlobal = totalResult.recordset[0].total;
      if (totalUsosGlobal >= promo.LimiteUsosTotal) {
        return res.status(422).json({ success: false, message: 'La promoción ha alcanzado su límite global de usos.' });
      }
    }

    // 5. Verificar límite de usos por cliente
    const usosCliente = await UsoPromocion.countUsosPorCliente(IdPromocion, IdCliente);
    if (promo.LimiteUsosCliente !== null && usosCliente >= promo.LimiteUsosCliente) {
      return res.status(422).json({ success: false, message: 'El cliente ya agotó sus usos para esta promoción.' });
    }

    // 6. Validar cupón si se envió
    let cupon = null;
    if (CodigoCupon) {
      cupon = await Cupon.findByCodigo(CodigoCupon);
      if (!cupon) return res.status(404).json({ success: false, message: 'Cupón no válido o inactivo.' });
      if (cupon.IdPromocion !== IdPromocion) {
        return res.status(422).json({ success: false, message: 'El cupón no pertenece a esta promoción.' });
      }
      if (cupon.LimiteUsos !== null && cupon.UsosActuales >= cupon.LimiteUsos) {
        return res.status(422).json({ success: false, message: 'El cupón ha alcanzado su límite de usos.' });
      }
    }

    // 7. Calcular descuento según tipo de promoción
    // IdTipoPromocion: 1=PORCENTAJE, 2=MONTO_FIJO, 3=2X1, 4=REGALO
    let MontoDescuento = 0;
    switch (promo.IdTipoPromocion) {
      case 1: // PORCENTAJE
        MontoDescuento = parseFloat((MontoOriginal * promo.ValorDescuento / 100).toFixed(2));
        break;
      case 2: // MONTO_FIJO
        MontoDescuento = Math.min(promo.ValorDescuento, MontoOriginal);
        break;
      case 3: // 2X1 — el descuento equivale al 50% del monto
        MontoDescuento = parseFloat((MontoOriginal * 0.5).toFixed(2));
        break;
      case 4: // REGALO — descuento = ValorDescuento (precio del regalo)
        MontoDescuento = promo.ValorDescuento;
        break;
      default:
        MontoDescuento = 0;
    }

    const MontoFinal = Math.max(0, parseFloat((MontoOriginal - MontoDescuento).toFixed(2)));

    // 8. Registrar el uso
    const uso = await UsoPromocion.create({
      MontoOriginal,
      MontoDescuento,
      MontoFinal,
      Canal: Canal ?? null,
      FechaAplicacion: new Date(),
      Estatus: 1,
      IdUsuarioCrea,
      IdPromocion,
      IdCupon: cupon?.Id ?? null,
      IdCliente,
      IdOrden,
    });

    // 9. Incrementar contador del cupón si aplica
    if (cupon) {
      await Cupon.incrementarUso(cupon.Id);
    }

    res.status(201).json({
      success: true,
      data: {
        uso,
        MontoOriginal,
        MontoDescuento,
        MontoFinal,
        cupon: cupon ? { Id: cupon.Id, Codigo: cupon.Codigo } : null,
      },
    });
  } catch (err) { next(err); }
};
