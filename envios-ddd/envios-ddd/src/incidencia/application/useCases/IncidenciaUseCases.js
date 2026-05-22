const Incidencia = require('../../domain/entities/Incidencia');
const { NotFoundException } = require('../../../shared/domain/DomainException');

class ObtenerIncidenciasPorEnvioUseCase {
  constructor(incidenciaRepo, envioRepo) {
    this._incRepo  = incidenciaRepo;
    this._envioRepo = envioRepo;
  }

  async execute(idEnvio) {
    const envio = await this._envioRepo.findById(idEnvio);
    if (!envio) throw new NotFoundException('Envío');
    return this._incRepo.findByEnvio(idEnvio);
  }
}

class ObtenerIncidenciaPorIdUseCase {
  constructor(incidenciaRepo) {
    this._repo = incidenciaRepo;
  }

  async execute(id) {
    const row = await this._repo.findById(id);
    if (!row) throw new NotFoundException('Incidencia');
    return row;
  }
}

class CrearIncidenciaUseCase {
  constructor(incidenciaRepo, envioRepo) {
    this._incRepo   = incidenciaRepo;
    this._envioRepo = envioRepo;
  }

  async execute(idEnvio, dto) {
    const envio = await this._envioRepo.findById(idEnvio);
    if (!envio) throw new NotFoundException('Envío');

    const incidencia = Incidencia.create({
      descripcion:        dto.Descripcion,
      idEnvio,
      idTipoIncidencia:   dto.IdTipoIncidencia,
      idEstadoIncidencia: dto.IdEstadoIncidencia,
      idUsuarioCrea:      dto.IdUsuarioCrea,
    });

    const saved = await this._incRepo.save(incidencia);
    return saved.toJSON();
  }
}

class ResolverIncidenciaUseCase {
  constructor(incidenciaRepo) {
    this._repo = incidenciaRepo;
  }

  async execute(id, dto, idUsuario) {
    const raw = await this._repo.findById(id);
    if (!raw) throw new NotFoundException('Incidencia');

    const incidencia = Incidencia.reconstitute(raw);
    incidencia.resolver(dto.Resolucion, dto.IdEstadoIncidencia, idUsuario);

    const updated = await this._repo.update(incidencia);
    return updated ? updated.toJSON() : null;
  }
}

class EliminarIncidenciaUseCase {
  constructor(incidenciaRepo) {
    this._repo = incidenciaRepo;
  }

  async execute(id, idUsuario) {
    const raw = await this._repo.findById(id);
    if (!raw) throw new NotFoundException('Incidencia');

    const incidencia = Incidencia.reconstitute(raw);
    incidencia.eliminar(idUsuario);

    await this._repo.update(incidencia);
  }
}

module.exports = {
  ObtenerIncidenciasPorEnvioUseCase,
  ObtenerIncidenciaPorIdUseCase,
  CrearIncidenciaUseCase,
  ResolverIncidenciaUseCase,
  EliminarIncidenciaUseCase,
};
