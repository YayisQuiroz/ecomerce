const {
  ObtenerRastreosPorEnvioUseCase,
  ObtenerRastreoPorIdUseCase,
  RegistrarRastreoEventoUseCase,
  EliminarRastreoEventoUseCase,
} = require('../../application/useCases/RastreoEventoUseCases');
const PostgresRastreoEventoRepository = require('../../infrastructure/persistence/PostgresRastreoEventoRepository');
const PostgresEnvioRepository = require('../../../envio/infrastructure/persistence/PostgresEnvioRepository');

const rastreoRepo = new PostgresRastreoEventoRepository();
const envioRepo   = new PostgresEnvioRepository();

const getByEnvio  = new ObtenerRastreosPorEnvioUseCase(rastreoRepo);
const getById     = new ObtenerRastreoPorIdUseCase(rastreoRepo);
const registrar   = new RegistrarRastreoEventoUseCase(rastreoRepo, envioRepo);
const eliminar    = new EliminarRastreoEventoUseCase(rastreoRepo);

const rastreoEventoController = {
  async getByEnvio(req, res, next) {
    try { res.json(await getByEnvio.execute(req.params.idEnvio)); }
    catch (err) { next(err); }
  },

  async getById(req, res, next) {
    try { res.json(await getById.execute(req.params.id)); }
    catch (err) { next(err); }
  },

  async create(req, res, next) {
    try {
      const row = await registrar.execute(req.params.idEnvio, {
        ...req.body, IdUsuarioCrea: req.userId,
      });
      res.status(201).json(row);
    } catch (err) { next(err); }
  },

  async remove(req, res, next) {
    try {
      await eliminar.execute(req.params.id, req.userId);
      res.json({ message: 'Evento de rastreo eliminado correctamente.' });
    } catch (err) { next(err); }
  },
};

module.exports = rastreoEventoController;
