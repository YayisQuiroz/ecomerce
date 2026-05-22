const pool = require('../../../shared/infrastructure/pool');
const RastreoEvento = require('../../domain/entities/RastreoEvento');

class PostgresRastreoEventoRepository {
  async findByEnvio(idEnvio) {
    const { rows } = await pool.query(
      `SELECT re.*,
              tr."Descripcion" AS "TipoRastreoDesc",
              ee."Descripcion" AS "EstadoEventoDesc"
       FROM "RastreoEvento" re
       JOIN "TipoRastreo"  tr ON tr."Id" = re."IdTipoRastreo"
       JOIN "EstadoEvento" ee ON ee."Id" = re."IdEstadoEvento"
       WHERE re."IdEnvio" = $1 AND re."Estatus" = 1
       ORDER BY re."FechaHora" DESC`,
      [idEnvio]
    );
    return rows;
  }

  async findById(id) {
    const { rows } = await pool.query(
      `SELECT re.*,
              tr."Descripcion" AS "TipoRastreoDesc",
              ee."Descripcion" AS "EstadoEventoDesc"
       FROM "RastreoEvento" re
       JOIN "TipoRastreo"  tr ON tr."Id" = re."IdTipoRastreo"
       JOIN "EstadoEvento" ee ON ee."Id" = re."IdEstadoEvento"
       WHERE re."Id" = $1`,
      [id]
    );
    return rows[0] || null;
  }

  async save(evento) {
    const { rows } = await pool.query(
      `INSERT INTO "RastreoEvento"
         ("Descripcion","Responsable","FechaHora",
          "IdUsuarioCrea","IdEnvio","IdTipoRastreo","IdEstadoEvento")
       VALUES ($1,$2,$3,$4,$5,$6,$7)
       RETURNING *`,
      [
        evento.descripcion, evento.responsable, evento.fechaHora,
        evento.idUsuarioCrea, evento.idEnvio, evento.idTipoRastreo, evento.idEstadoEvento,
      ]
    );
    return RastreoEvento.reconstitute(rows[0]);
  }

  async update(evento) {
    const { rows } = await pool.query(
      `UPDATE "RastreoEvento"
       SET "Estatus" = $1, "FechaModificacion" = NOW(), "IdUsuarioModifica" = $2
       WHERE "Id" = $3 RETURNING *`,
      [evento.estatus, evento.idUsuarioModifica, evento.id]
    );
    return rows[0] ? RastreoEvento.reconstitute(rows[0]) : null;
  }
}

module.exports = PostgresRastreoEventoRepository;
