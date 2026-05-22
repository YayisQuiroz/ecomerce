const {
  ObtenerEnviosUseCase,
  ObtenerEnvioPorIdUseCase,
  ObtenerEnvioPorGuiaUseCase,
  CrearEnvioUseCase,
  ActualizarEnvioUseCase,
  CambiarEstadoEnvioUseCase,
  CancelarEnvioUseCase,
} = require('../../application/useCases/EnvioUseCases');
const PostgresEnvioRepository = require('../../infrastructure/persistence/PostgresEnvioRepository');

// Composición de dependencias (poor-man's DI)
const repo = new PostgresEnvioRepository();

const getAll          = new ObtenerEnviosUseCase(repo);
const getById         = new ObtenerEnvioPorIdUseCase(repo);
const getByGuia       = new ObtenerEnvioPorGuiaUseCase(repo);
const crearEnvio      = new CrearEnvioUseCase(repo);
const actualizarEnvio = new ActualizarEnvioUseCase(repo);
const cambiarEstado   = new CambiarEstadoEnvioUseCase(repo);
const cancelarEnvio   = new CancelarEnvioUseCase(repo);

const envioController = {
  async getAll(req, res, next) {
    try {
      const { page = 1, limit = 20, idEstado, idTransportista } = req.query;
      const rows = await getAll.execute({
        page: parseInt(page), limit: parseInt(limit), idEstado, idTransportista,
      });
      res.json(rows);
    } catch (err) { next(err); }
  },

  async getById(req, res, next) {
    try {
      const row = await getById.execute(req.params.id);
      res.json(row);
    } catch (err) { next(err); }
  },

  async getByNumeroGuia(req, res, next) {
    try {
      const row = await getByGuia.execute(req.params.numeroGuia);
      res.json(row);
    } catch (err) { next(err); }
  },

  async create(req, res, next) {
    try {
      const row = await crearEnvio.execute({ ...req.body, IdUsuarioCrea: req.userId });
      res.status(201).json(row);
    } catch (err) { next(err); }
  },

  async update(req, res, next) {
    try {
      const row = await actualizarEnvio.execute(req.params.id, req.body, req.userId);
      res.json(row);
    } catch (err) { next(err); }
  },

  async cambiarEstado(req, res, next) {
    try {
      const { IdEstadoEnvio, FechaEntregaReal } = req.body;
      const row = await cambiarEstado.execute(
        req.params.id, IdEstadoEnvio, req.userId, FechaEntregaReal
      );
      res.json(row);
    } catch (err) { next(err); }
  },

  async remove(req, res, next) {
    try {
      await cancelarEnvio.execute(req.params.id, req.userId);
      res.json({ message: 'Envío cancelado correctamente.' });
    } catch (err) { next(err); }
  },
};

module.exports = envioController;
