const RastreoEvento = require('../../domain/entities/RastreoEvento');
const { NotFoundException } = require('../../../shared/domain/DomainException');

class ObtenerRastreosPorEnvioUseCase {
  constructor(rastreoRepo) { this._repo = rastreoRepo; }
  async execute(idEnvio) { return this._repo.findByEnvio(idEnvio); }
}

class ObtenerRastreoPorIdUseCase {
  constructor(rastreoRepo) { this._repo = rastreoRepo; }
  async execute(id) {
    const row = await this._repo.findById(id);
    if (!row) throw new NotFoundException('RastreoEvento');
    return row;
  }
}

class RegistrarRastreoEventoUseCase {
  constructor(rastreoRepo, envioRepo) {
    this._rastreoRepo = rastreoRepo;
    this._envioRepo   = envioRepo;
  }

  async execute(idEnvio, dto) {
    const envio = await this._envioRepo.findById(idEnvio);
    if (!envio) throw new NotFoundException('Envío');

    const evento = RastreoEvento.create({
      descripcion:    dto.Descripcion,
      responsable:    dto.Responsable,
      fechaHora:      dto.FechaHora,
      idEnvio,
      idTipoRastreo:  dto.IdTipoRastreo,
      idEstadoEvento: dto.IdEstadoEvento,
      idUsuarioCrea:  dto.IdUsuarioCrea,
    });

    const saved = await this._rastreoRepo.save(evento);
    return saved.toJSON();
  }
}

class EliminarRastreoEventoUseCase {
  constructor(rastreoRepo) { this._repo = rastreoRepo; }

  async execute(id, idUsuario) {
    const raw = await this._repo.findById(id);
    if (!raw) throw new NotFoundException('RastreoEvento');

    const evento = RastreoEvento.reconstitute(raw);
    evento.eliminar(idUsuario);
    await this._repo.update(evento);
  }
}

module.exports = {
  ObtenerRastreosPorEnvioUseCase,
  ObtenerRastreoPorIdUseCase,
  RegistrarRastreoEventoUseCase,
  EliminarRastreoEventoUseCase,
};
