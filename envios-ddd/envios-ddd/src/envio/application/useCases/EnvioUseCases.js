const Envio = require('../../domain/entities/Envio');
const { NotFoundException } = require('../../../shared/domain/DomainException');

class ObtenerEnviosUseCase {
  constructor(envioRepository) { this._repo = envioRepository; }
  async execute(filters) { return this._repo.findAll(filters); }
}

class ObtenerEnvioPorIdUseCase {
  constructor(envioRepository) { this._repo = envioRepository; }
  async execute(id) {
    const envio = await this._repo.findById(id);
    if (!envio) throw new NotFoundException('Envío');
    return envio;
  }
}

class ObtenerEnvioPorGuiaUseCase {
  constructor(envioRepository) { this._repo = envioRepository; }
  async execute(numeroGuia) {
    const envio = await this._repo.findByNumeroGuia(numeroGuia);
    if (!envio) throw new NotFoundException('Envío');
    return envio.toJSON();
  }
}

class CrearEnvioUseCase {
  constructor(envioRepository) { this._repo = envioRepository; }
  async execute(dto) {
    const envio = Envio.create({
      id: undefined,
      numeroGuia: dto.NumeroGuia, costoEnvio: dto.CostoEnvio,
      notas: dto.Notas, fechaEntregaReal: dto.FechaEntregaReal,
      idOrden: dto.IdOrden, idTipoPaquete: dto.IdTipoPaquete,
      idTransportista: dto.IdTransportista, idTipoEnvio: dto.IdTipoEnvio,
      idEstadoEnvio: dto.IdEstadoEnvio, idUsuarioCrea: dto.IdUsuarioCrea,
    });
    const saved = await this._repo.save(envio);
    return saved.toJSON();
  }
}

class ActualizarEnvioUseCase {
  constructor(envioRepository) { this._repo = envioRepository; }
  async execute(id, dto, idUsuario) {
    const raw = await this._repo.findById(id);
    if (!raw) throw new NotFoundException('Envío');
    const envio = Envio.reconstitute(raw);
    envio.actualizar({
      numeroGuia: dto.NumeroGuia, costoEnvio: dto.CostoEnvio,
      notas: dto.Notas, fechaEntregaReal: dto.FechaEntregaReal,
      idTipoPaquete: dto.IdTipoPaquete, idTransportista: dto.IdTransportista,
      idTipoEnvio: dto.IdTipoEnvio,
    }, idUsuario);
    const updated = await this._repo.update(envio);
    return updated ? updated.toJSON() : null;
  }
}

class CambiarEstadoEnvioUseCase {
  constructor(envioRepository) { this._repo = envioRepository; }
  async execute(id, idEstadoEnvio, idUsuario, fechaEntregaReal = null) {
    const raw = await this._repo.findById(id);
    if (!raw) throw new NotFoundException('Envío');
    const envio = Envio.reconstitute(raw);
    envio.cambiarEstado(idEstadoEnvio, idUsuario, fechaEntregaReal);
    const updated = await this._repo.update(envio);
    return updated ? updated.toJSON() : null;
  }
}

class CancelarEnvioUseCase {
  constructor(envioRepository) { this._repo = envioRepository; }
  async execute(id, idUsuario) {
    const raw = await this._repo.findById(id);
    if (!raw) throw new NotFoundException('Envío');
    const envio = Envio.reconstitute(raw);
    envio.cancelar(idUsuario);
    await this._repo.update(envio);
  }
}

module.exports = {
  ObtenerEnviosUseCase, ObtenerEnvioPorIdUseCase, ObtenerEnvioPorGuiaUseCase,
  CrearEnvioUseCase, ActualizarEnvioUseCase, CambiarEstadoEnvioUseCase, CancelarEnvioUseCase,
};
