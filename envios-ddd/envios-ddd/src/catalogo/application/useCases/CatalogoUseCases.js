const CatalogoItem = require('../../domain/entities/CatalogoItem');
const { NotFoundException } = require('../../../shared/domain/DomainException');

function makeCatalogoUseCases(repo, tabla, extraKeys = []) {
  return {
    async getAll() {
      return repo.findAll();
    },

    async getById(id) {
      const row = await repo.findById(id);
      if (!row) throw new NotFoundException(tabla);
      return row;
    },

    async create(dto) {
      const extra = {};
      for (const k of extraKeys) {
        if (dto[k] !== undefined) extra[k] = dto[k];
      }
      const item = CatalogoItem.create({
        descripcion:  dto.Descripcion,
        idUsuarioCrea: dto.IdUsuarioCrea,
        extra,
      });
      const saved = await repo.save(item);
      return saved.toJSON();
    },

    async update(id, dto, idUsuario) {
      const raw = await repo.findById(id);
      if (!raw) throw new NotFoundException(tabla);

      const item = CatalogoItem.reconstitute(raw, extraKeys);
      const extra = {};
      for (const k of extraKeys) {
        if (dto[k] !== undefined) extra[k] = dto[k];
      }
      item.actualizar(dto.Descripcion, extra, idUsuario);

      const updated = await repo.update(item);
      return updated ? updated.toJSON() : null;
    },

    async remove(id, idUsuario) {
      const raw = await repo.findById(id);
      if (!raw) throw new NotFoundException(tabla);

      const item = CatalogoItem.reconstitute(raw, extraKeys);
      item.desactivar(idUsuario);
      await repo.update(item);
    },
  };
}

module.exports = makeCatalogoUseCases;
