const AggregateRoot = require('../../../shared/domain/AggregateRoot');

class RastreoEvento extends AggregateRoot {
  constructor(props) {
    super();
    this.id               = props.id;
    this.descripcion      = props.descripcion;
    this.responsable      = props.responsable;
    this.fechaHora        = props.fechaHora;
    this.idEnvio          = props.idEnvio;
    this.idTipoRastreo    = props.idTipoRastreo;
    this.idEstadoEvento   = props.idEstadoEvento;
    this.idUsuarioCrea    = props.idUsuarioCrea;
    this.idUsuarioModifica = props.idUsuarioModifica ?? null;
    this.estatus          = props.estatus ?? 1;
    this.fechaCreacion    = props.fechaCreacion ?? null;
  }

  static create(props) {
    return new RastreoEvento(props);
  }

  static reconstitute(raw) {
    return new RastreoEvento({
      id:               raw.Id,
      descripcion:      raw.Descripcion,
      responsable:      raw.Responsable,
      fechaHora:        raw.FechaHora,
      idEnvio:          raw.IdEnvio,
      idTipoRastreo:    raw.IdTipoRastreo,
      idEstadoEvento:   raw.IdEstadoEvento,
      idUsuarioCrea:    raw.IdUsuarioCrea,
      idUsuarioModifica: raw.IdUsuarioModifica,
      estatus:          raw.Estatus,
      fechaCreacion:    raw.FechaCreacion,
    });
  }

  eliminar(idUsuario) {
    this.estatus           = 0;
    this.idUsuarioModifica = idUsuario;
  }

  toJSON() {
    return {
      Id: this.id,
      Descripcion: this.descripcion,
      Responsable: this.responsable,
      FechaHora: this.fechaHora,
      IdEnvio: this.idEnvio,
      IdTipoRastreo: this.idTipoRastreo,
      IdEstadoEvento: this.idEstadoEvento,
      IdUsuarioCrea: this.idUsuarioCrea,
      Estatus: this.estatus,
      FechaCreacion: this.fechaCreacion,
    };
  }
}

module.exports = RastreoEvento;
