const UsoPromocion = require('../../repositories/usoPromocion.model');
const Cupon        = require('../../../../cupon/infrastructure/repositories/cupon.model');

exports.getAll = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, idPromocion, idCliente } = req.query;
    const result = await UsoPromocion.findAll({
      page: parseInt(page),
      limit: parseInt(limit),
      idPromocion: idPromocion ? parseInt(idPromocion) : undefined,
      idCliente: idCliente ? parseInt(idCliente) : undefined,
    });
    res.json({ success: true, ...result });
  } catch (err) { next(err); }
};

exports.getById = async (req, res, next) => {
  try {
    const uso = await UsoPromocion.findById(parseInt(req.params.id));
    if (!uso) return res.status(404).json({ success: false, message: 'Registro no encontrado.' });
    res.json({ success: true, data: uso });
  } catch (err) { next(err); }
};

exports.registrar = async (req, res, next) => {
  try {
    const uso = await UsoPromocion.create(req.body);

    // Si el uso incluyó cupón, incrementar su contador
    if (req.body.IdCupon) {
      await Cupon.incrementarUso(req.body.IdCupon);
    }

    res.status(201).json({ success: true, data: uso });
  } catch (err) { next(err); }
};

exports.anular = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    const uso = await UsoPromocion.findById(id);
    if (!uso) return res.status(404).json({ success: false, message: 'Uso no encontrado.' });
    if (uso.Estatus === 0) {
      return res.status(409).json({ success: false, message: 'El uso ya estaba anulado.' });
    }

    const anulado = await UsoPromocion.anular(id, req.body.IdUsuarioModifica);

    // Revertir contador del cupón si aplicaba
    if (uso.IdCupon) {
      await Cupon.decrementarUso(uso.IdCupon);
    }

    res.json({ success: true, data: anulado });
  } catch (err) { next(err); }
};
