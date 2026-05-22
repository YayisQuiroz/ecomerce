const makePostgresCatalogoRepository = require('../../infrastructure/persistence/PostgresCatalogoRepository');
const makeCatalogoUseCases = require('../../application/useCases/CatalogoUseCases');

function makeCatalogoController(tabla, extraKeys = []) {
  const repo = makePostgresCatalogoRepository(tabla, extraKeys);
  const uc   = makeCatalogoUseCases(repo, tabla, extraKeys);

  return {
    async getAll(req, res, next) {
      try { res.json(await uc.getAll()); }
      catch (err) { next(err); }
    },

    async getById(req, res, next) {
      try { res.json(await uc.getById(req.params.id)); }
      catch (err) { next(err); }
    },

    async create(req, res, next) {
      try {
        const row = await uc.create({ ...req.body, IdUsuarioCrea: req.userId });
        res.status(201).json(row);
      } catch (err) { next(err); }
    },

    async update(req, res, next) {
      try {
        const row = await uc.update(req.params.id, req.body, req.userId);
        res.json(row);
      } catch (err) { next(err); }
    },

    async remove(req, res, next) {
      try {
        await uc.remove(req.params.id, req.userId);
        res.json({ message: `${tabla} desactivado correctamente.` });
      } catch (err) { next(err); }
    },
  };
}

module.exports = makeCatalogoController;
