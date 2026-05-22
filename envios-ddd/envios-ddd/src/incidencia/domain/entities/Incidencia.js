const AggregateRoot = require('../../../shared/domain/AggregateRoot');

class Incidencia extends AggregateRoot {
  constructor(props) {
    super();
    this.id                  = props.id;
    this.descripcion         = props.descripcion;
    this.resolucion          = props.resolucion ?? null;
    this.idEnvio             = props.idEnvio;
    this.idTipoIncidencia    = props.idTipoIncidencia;
    this.idEstadoIncidencia  = props.idEstadoIncidencia;
    this.idUsuarioCrea       = props.idUsuarioCrea;
    this.idUsuarioModifica   = props.idUsuarioModifica ?? null;
    this.estatus             = props.estatus ?? 1;
    this.fechaCreacion       = props.fechaCreacion ?? null;
    this.fechaModificacion   = props.fechaModificacion ?? null;
  }

  static create(props) {
    return new Incidencia(props);
  }

  static reconstitute(raw) {
    return new Incidencia({
      id:                  raw.Id,
      descripcion:         raw.Descripcion,
      resolucion:          raw.Resolucion,
      idEnvio:             raw.IdEnvio,
      idTipoIncidencia:    raw.IdTipoIncidencia,
      idEstadoIncidencia:  raw.IdEstadoIncidencia,
      idUsuarioCrea:       raw.IdUsuarioCrea,
      idUsuarioModifica:   raw.IdUsuarioModifica,
      estatus:             raw.Estatus,
      fechaCreacion:       raw.FechaCreacion,
      fechaModificacion:   raw.FechaModificacion,
    });
  }

  resolver(resolucion, idEstadoIncidencia, idUsuario) {
    this.resolucion         = resolucion;
    this.idEstadoIncidencia = idEstadoIncidencia;
    this.idUsuarioModifica  = idUsuario;
  }

  eliminar(idUsuario) {
    this.estatus           = 0;
    this.idUsuarioModifica = idUsuario;
  }

  toJSON() {
    return {
      Id: this.id,
      Descripcion: this.descripcion,
      Resolucion: this.resolucion,
      IdEnvio: this.idEnvio,
      IdTipoIncidencia: this.idTipoIncidencia,
      IdEstadoIncidencia: this.idEstadoIncidencia,
      IdUsuarioCrea: this.idUsuarioCrea,
      Estatus: this.estatus,
      FechaCreacion: this.fechaCreacion,
    };
  }
}

module.exports = Incidencia;
