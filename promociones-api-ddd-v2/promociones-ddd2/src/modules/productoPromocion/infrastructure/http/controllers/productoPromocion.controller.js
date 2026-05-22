const ProductoPromocion = require('../../repositories/productoPromocion.model');
const Promocion        = require('../../../../promocion/infrastructure/repositories/promocion.model');

exports.getByPromocion = async (req, res, next) => {
  try {
    const idPromocion = parseInt(req.params.id);
    const promo = await Promocion.findById(idPromocion);
    if (!promo) return res.status(404).json({ success: false, message: 'Promoción no encontrada.' });

    const productos = await ProductoPromocion.findByPromocion(idPromocion);
    res.json({ success: true, data: productos });
  } catch (err) { next(err); }
};

exports.addToPromocion = async (req, res, next) => {
  try {
    const idPromocion = parseInt(req.params.id);
    const promo = await Promocion.findById(idPromocion);
    if (!promo) return res.status(404).json({ success: false, message: 'Promoción no encontrada.' });

    const item = await ProductoPromocion.create({
      ...req.body,
      IdPromocion: idPromocion,
    });
    res.status(201).json({ success: true, data: item });
  } catch (err) { next(err); }
};

exports.removeFromPromocion = async (req, res, next) => {
  try {
    const deleted = await ProductoPromocion.remove(parseInt(req.params.ppId));
    if (!deleted) return res.status(404).json({ success: false, message: 'Producto-Promoción no encontrado.' });
    res.json({ success: true, message: 'Producto eliminado de la promoción.' });
  } catch (err) { next(err); }
};
