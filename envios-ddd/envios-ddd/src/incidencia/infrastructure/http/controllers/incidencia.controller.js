const {
  ObtenerIncidenciasPorEnvioUseCase,
  ObtenerIncidenciaPorIdUseCase,
  CrearIncidenciaUseCase,
  ResolverIncidenciaUseCase,
  EliminarIncidenciaUseCase,
} = require('../../application/useCases/IncidenciaUseCases');
const PostgresIncidenciaRepository = require('../../infrastructure/persistence/PostgresIncidenciaRepository');
const PostgresEnvioRepository = require('../../../envio/infrastructure/persistence/PostgresEnvioRepository');

const incRepo  = new PostgresIncidenciaRepository();
const envioRepo = new PostgresEnvioRepository();

const getByEnvio   = new ObtenerIncidenciasPorEnvioUseCase(incRepo, envioRepo);
const getById      = new ObtenerIncidenciaPorIdUseCase(incRepo);
const crearInc     = new CrearIncidenciaUseCase(incRepo, envioRepo);
const resolverInc  = new ResolverIncidenciaUseCase(incRepo);
const eliminarInc  = new EliminarIncidenciaUseCase(incRepo);

const incidenciaController = {
  async getByEnvio(req, res, next) {
    try {
      const rows = await getByEnvio.execute(req.params.idEnvio);
      res.json(rows);
    } catch (err) { next(err); }
  },

  async getById(req, res, next) {
    try {
      const row = await getById.execute(req.params.id);
      res.json(row);
    } catch (err) { next(err); }
  },

  async create(req, res, next) {
    try {
      const row = await crearInc.execute(req.params.idEnvio, {
        ...req.body, IdUsuarioCrea: req.userId,
      });
      res.status(201).json(row);
    } catch (err) { next(err); }
  },

  async resolver(req, res, next) {
    try {
      const row = await resolverInc.execute(req.params.id, req.body, req.userId);
      res.json(row);
    } catch (err) { next(err); }
  },

  async remove(req, res, next) {
    try {
      await eliminarInc.execute(req.params.id, req.userId);
      res.json({ message: 'Incidencia eliminada correctamente.' });
    } catch (err) { next(err); }
  },
};

module.exports = incidenciaController;
