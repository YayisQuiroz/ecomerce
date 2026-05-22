// ─────────────────────────────────────────────────────────────
// Catalogo Entity (domain)
// ─────────────────────────────────────────────────────────────
class CatalogoItem {
  constructor(props) {
    this.id               = props.id;
    this.descripcion      = props.descripcion;
    this.idUsuarioCrea    = props.idUsuarioCrea;
    this.idUsuarioModifica = props.idUsuarioModifica ?? null;
    this.estatus          = props.estatus ?? 1;
    this.extra            = props.extra ?? {};
    this.fechaCreacion    = props.fechaCreacion ?? null;
    this.fechaModificacion = props.fechaModificacion ?? null;
  }

  static create(props) { return new CatalogoItem(props); }

  static reconstitute(raw, extraKeys = []) {
    const extra = {};
    for (const k of extraKeys) {
      if (raw[k] !== undefined) extra[k] = raw[k];
    }
    return new CatalogoItem({
      id: raw.Id, descripcion: raw.Descripcion,
      idUsuarioCrea: raw.IdUsuarioCrea, idUsuarioModifica: raw.IdUsuarioModifica,
      estatus: raw.Estatus, extra,
      fechaCreacion: raw.FechaCreacion, fechaModificacion: raw.FechaModificacion,
    });
  }

  actualizar(descripcion, extra, idUsuario) {
    if (descripcion !== undefined) this.descripcion = descripcion;
    Object.assign(this.extra, extra);
    this.idUsuarioModifica = idUsuario;
  }

  desactivar(idUsuario) { this.estatus = 0; this.idUsuarioModifica = idUsuario; }

  toJSON() {
    return { Id: this.id, Descripcion: this.descripcion, Estatus: this.estatus, ...this.extra };
  }
}

module.exports = CatalogoItem;
