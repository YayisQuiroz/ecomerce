const AggregateRoot = require('../../../shared/domain/AggregateRoot');
const { NumeroGuia, CostoEnvio } = require('../valueObjects/EnvioValueObjects');
const { EnvioCreado, EstadoEnvioCambiado, EnvioCancelado } = require('../events/EnvioEvents');

/**
 * Aggregate Root: Envio
 *
 * Encapsula la lógica de negocio del dominio de envíos.
 * Ninguna capa externa debe mutar el estado directamente.
 */
class Envio extends AggregateRoot {
  #id;
  #numeroGuia;
  #costoEnvio;
  #notas;
  #fechaEntregaReal;
  #idOrden;
  #idTipoPaquete;
  #idTransportista;
  #idTipoEnvio;
  #idEstadoEnvio;
  #idUsuarioCrea;
  #idUsuarioModifica;
  #estatus;
  #fechaCreacion;
  #fechaModificacion;

  constructor(props) {
    super();
    this.#id               = props.id;
    this.#numeroGuia       = new NumeroGuia(props.numeroGuia);
    this.#costoEnvio       = new CostoEnvio(props.costoEnvio);
    this.#notas            = props.notas ?? null;
    this.#fechaEntregaReal = props.fechaEntregaReal ?? null;
    this.#idOrden          = props.idOrden;
    this.#idTipoPaquete    = props.idTipoPaquete;
    this.#idTransportista  = props.idTransportista;
    this.#idTipoEnvio      = props.idTipoEnvio;
    this.#idEstadoEnvio    = props.idEstadoEnvio;
    this.#idUsuarioCrea    = props.idUsuarioCrea;
    this.#idUsuarioModifica = props.idUsuarioModifica ?? null;
    this.#estatus          = props.estatus ?? 1;
    this.#fechaCreacion    = props.fechaCreacion ?? null;
    this.#fechaModificacion = props.fechaModificacion ?? null;
  }

  // ── Factory method ────────────────────────────────────────────
  static create(props) {
    const envio = new Envio(props);
    envio.addDomainEvent(
      new EnvioCreado(envio.#id, envio.#numeroGuia.value, envio.#idEstadoEnvio)
    );
    return envio;
  }

  static reconstitute(raw) {
    return new Envio({
      id:               raw.Id,
      numeroGuia:       raw.NumeroGuia,
      costoEnvio:       raw.CostoEnvio,
      notas:            raw.Notas,
      fechaEntregaReal: raw.FechaEntregaReal,
      idOrden:          raw.IdOrden,
      idTipoPaquete:    raw.IdTipoPaquete,
      idTransportista:  raw.IdTransportista,
      idTipoEnvio:      raw.IdTipoEnvio,
      idEstadoEnvio:    raw.IdEstadoEnvio,
      idUsuarioCrea:    raw.IdUsuarioCrea,
      idUsuarioModifica: raw.IdUsuarioModifica,
      estatus:          raw.Estatus,
      fechaCreacion:    raw.FechaCreacion,
      fechaModificacion: raw.FechaModificacion,
    });
  }

  // ── Comportamiento de dominio ─────────────────────────────────
  cambiarEstado(idEstadoNuevo, idUsuario, fechaEntregaReal = null) {
    const anterior = this.#idEstadoEnvio;
    this.#idEstadoEnvio = idEstadoNuevo;
    this.#idUsuarioModifica = idUsuario;
    if (fechaEntregaReal) this.#fechaEntregaReal = fechaEntregaReal;

    this.addDomainEvent(new EstadoEnvioCambiado(this.#id, anterior, idEstadoNuevo));
  }

  cancelar(idUsuario) {
    this.#estatus = 0;
    this.#idUsuarioModifica = idUsuario;
    this.addDomainEvent(new EnvioCancelado(this.#id));
  }

  actualizar(data, idUsuario) {
    if (data.numeroGuia     !== undefined) this.#numeroGuia     = new NumeroGuia(data.numeroGuia);
    if (data.costoEnvio     !== undefined) this.#costoEnvio     = new CostoEnvio(data.costoEnvio);
    if (data.notas          !== undefined) this.#notas          = data.notas;
    if (data.fechaEntregaReal !== undefined) this.#fechaEntregaReal = data.fechaEntregaReal;
    if (data.idTipoPaquete  !== undefined) this.#idTipoPaquete  = data.idTipoPaquete;
    if (data.idTransportista !== undefined) this.#idTransportista = data.idTransportista;
    if (data.idTipoEnvio    !== undefined) this.#idTipoEnvio    = data.idTipoEnvio;
    this.#idUsuarioModifica = idUsuario;
  }

  // ── Getters (read-only exposure) ──────────────────────────────
  get id()               { return this.#id; }
  get numeroGuia()       { return this.#numeroGuia.value; }
  get costoEnvio()       { return this.#costoEnvio.value; }
  get notas()            { return this.#notas; }
  get fechaEntregaReal() { return this.#fechaEntregaReal; }
  get idOrden()          { return this.#idOrden; }
  get idTipoPaquete()    { return this.#idTipoPaquete; }
  get idTransportista()  { return this.#idTransportista; }
  get idTipoEnvio()      { return this.#idTipoEnvio; }
  get idEstadoEnvio()    { return this.#idEstadoEnvio; }
  get idUsuarioCrea()    { return this.#idUsuarioCrea; }
  get idUsuarioModifica() { return this.#idUsuarioModifica; }
  get estatus()          { return this.#estatus; }
  get fechaCreacion()    { return this.#fechaCreacion; }
  get fechaModificacion() { return this.#fechaModificacion; }

  toJSON() {
    return {
      Id: this.#id,
      NumeroGuia: this.#numeroGuia.value,
      CostoEnvio: this.#costoEnvio.value,
      Notas: this.#notas,
      FechaEntregaReal: this.#fechaEntregaReal,
      IdOrden: this.#idOrden,
      IdTipoPaquete: this.#idTipoPaquete,
      IdTransportista: this.#idTransportista,
      IdTipoEnvio: this.#idTipoEnvio,
      IdEstadoEnvio: this.#idEstadoEnvio,
      IdUsuarioCrea: this.#idUsuarioCrea,
      IdUsuarioModifica: this.#idUsuarioModifica,
      Estatus: this.#estatus,
      FechaCreacion: this.#fechaCreacion,
      FechaModificacion: this.#fechaModificacion,
    };
  }
}

module.exports = Envio;
