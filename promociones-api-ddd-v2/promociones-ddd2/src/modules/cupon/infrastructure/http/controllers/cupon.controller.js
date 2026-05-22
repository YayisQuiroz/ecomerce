const Cupon        = require('../../repositories/cupon.model');
const UsoPromocion = require('../../../../usoPromocion/infrastructure/repositories/usoPromocion.model');
const CuponCliente = require('../../../../cuponCliente/infrastructure/repositories/cuponCliente.model');

exports.getAll = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, idPromocion } = req.query;
    const result = await Cupon.findAll({
      page: parseInt(page),
      limit: parseInt(limit),
      idPromocion: idPromocion ? parseInt(idPromocion) : undefined,
    });
    res.json({ success: true, ...result });
  } catch (err) { next(err); }
};

exports.getById = async (req, res, next) => {
  try {
    const cupon = await Cupon.findById(parseInt(req.params.id));
    if (!cupon) return res.status(404).json({ success: false, message: 'Cupón no encontrado.' });
    res.json({ success: true, data: cupon });
  } catch (err) { next(err); }
};

exports.validar = async (req, res, next) => {
  try {
    const { codigo, idCliente } = req.query;
    if (!codigo || !idCliente) {
      return res.status(400).json({ success: false, message: 'Se requieren codigo e idCliente.' });
    }

    const cupon = await Cupon.findByCodigo(codigo);
    if (!cupon) return res.status(404).json({ success: false, message: 'Cupón no válido o inactivo.' });

    const ahora = new Date();
    if (ahora < new Date(cupon.FechaInicio) || ahora > new Date(cupon.FechaFin)) {
      return res.status(422).json({ success: false, message: 'El cupón está fuera del período de vigencia.' });
    }

    if (cupon.LimiteUsos !== null && cupon.UsosActuales >= cupon.LimiteUsos) {
      return res.status(422).json({ success: false, message: 'El cupón ha alcanzado su límite de usos.' });
    }

    const usosCliente = await UsoPromocion.countUsosPorCliente(cupon.IdPromocion, parseInt(idCliente));
    if (cupon.LimiteUsosCliente !== null && usosCliente >= cupon.LimiteUsosCliente) {
      return res.status(422).json({ success: false, message: 'El cliente ya agotó sus usos para esta promoción.' });
    }

    res.json({ success: true, message: 'Cupón válido.', data: cupon });
  } catch (err) { next(err); }
};

exports.create = async (req, res, next) => {
  try {
    const cupon = await Cupon.create(req.body);
    res.status(201).json({ success: true, data: cupon });
  } catch (err) { next(err); }
};

exports.update = async (req, res, next) => {
  try {
    const cupon = await Cupon.update(parseInt(req.params.id), req.body);
    if (!cupon) return res.status(404).json({ success: false, message: 'Cupón no encontrado.' });
    res.json({ success: true, data: cupon });
  } catch (err) { next(err); }
};

exports.remove = async (req, res, next) => {
  try {
    const deleted = await Cupon.remove(parseInt(req.params.id));
    if (!deleted) return res.status(404).json({ success: false, message: 'Cupón no encontrado.' });
    res.json({ success: true, message: 'Cupón eliminado.' });
  } catch (err) { next(err); }
};

exports.getClientes = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    const cupon = await Cupon.findById(id);
    if (!cupon) return res.status(404).json({ success: false, message: 'Cupón no encontrado.' });

    const { page = 1, limit = 20 } = req.query;
    const result = await CuponCliente.findAll({
      page: parseInt(page),
      limit: parseInt(limit),
      idCupon: id,
    });
    res.json({ success: true, ...result });
  } catch (err) { next(err); }
};
