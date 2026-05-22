class EnvioCreado {
  constructor(envioId, numeroGuia, idEstadoEnvio) {
    this.name = 'EnvioCreado';
    this.occurredOn = new Date();
    this.envioId = envioId;
    this.numeroGuia = numeroGuia;
    this.idEstadoEnvio = idEstadoEnvio;
  }
}

class EstadoEnvioCambiado {
  constructor(envioId, idEstadoAnterior, idEstadoNuevo) {
    this.name = 'EstadoEnvioCambiado';
    this.occurredOn = new Date();
    this.envioId = envioId;
    this.idEstadoAnterior = idEstadoAnterior;
    this.idEstadoNuevo = idEstadoNuevo;
  }
}

class EnvioCancelado {
  constructor(envioId) {
    this.name = 'EnvioCancelado';
    this.occurredOn = new Date();
    this.envioId = envioId;
  }
}

module.exports = { EnvioCreado, EstadoEnvioCambiado, EnvioCancelado };
