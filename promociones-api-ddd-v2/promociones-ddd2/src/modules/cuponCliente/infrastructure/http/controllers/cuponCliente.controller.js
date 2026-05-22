const CuponCliente = require('../../repositories/cuponCliente.model');

exports.getAll = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, idCliente, idCupon } = req.query;
    const result = await CuponCliente.findAll({
      page: parseInt(page),
      limit: parseInt(limit),
      idCliente: idCliente ? parseInt(idCliente) : undefined,
      idCupon:   idCupon   ? parseInt(idCupon)   : undefined,
    });
    res.json({ success: true, ...result });
  } catch (err) { next(err); }
};

exports.getById = async (req, res, next) => {
  try {
    const cc = await CuponCliente.findById(parseInt(req.params.id));
    if (!cc) return res.status(404).json({ success: false, message: 'Asignación no encontrada.' });
    res.json({ success: true, data: cc });
  } catch (err) { next(err); }
};

exports.create = async (req, res, next) => {
  try {
    const { IdCupon, IdCliente } = req.body;

    // Evitar duplicados activos
    const existente = await CuponCliente.findByClienteYCupon(IdCliente, IdCupon);
    if (existente && existente.Estatus === 1) {
      return res.status(409).json({
        success: false,
        message: 'El cliente ya tiene este cupón asignado y activo.',
      });
    }

    const cc = await CuponCliente.create(req.body);
    res.status(201).json({ success: true, data: cc });
  } catch (err) { next(err); }
};

exports.updateEstatus = async (req, res, next) => {
  try {
    const { Estatus, IdUsuarioModifica } = req.body;
    if (Estatus === undefined) {
      return res.status(400).json({ success: false, message: 'El campo Estatus es requerido.' });
    }
    const cc = await CuponCliente.updateEstatus(parseInt(req.params.id), Estatus, IdUsuarioModifica);
    if (!cc) return res.status(404).json({ success: false, message: 'Asignación no encontrada.' });
    res.json({ success: true, data: cc });
  } catch (err) { next(err); }
};

exports.remove = async (req, res, next) => {
  try {
    const deleted = await CuponCliente.remove(parseInt(req.params.id));
    if (!deleted) return res.status(404).json({ success: false, message: 'Asignación no encontrada.' });
    res.json({ success: true, message: 'Asignación de cupón eliminada.' });
  } catch (err) { next(err); }
};
