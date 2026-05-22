const pool = require('../../../shared/infrastructure/pool');
const Incidencia = require('../../domain/entities/Incidencia');

class PostgresIncidenciaRepository {
  async findByEnvio(idEnvio) {
    const { rows } = await pool.query(
      `SELECT i.*,
              ti."Descripcion" AS "TipoIncidenciaDesc",
              ei."Descripcion" AS "EstadoIncidenciaDesc"
       FROM "Incidencia" i
       JOIN "TipoIncidencia"   ti ON ti."Id" = i."IdTipoIncidencia"
       JOIN "EstadoIncidencia" ei ON ei."Id" = i."IdEstadoIncidencia"
       WHERE i."IdEnvio" = $1 AND i."Estatus" = 1
       ORDER BY i."FechaCreacion" DESC`,
      [idEnvio]
    );
    return rows;
  }

  async findById(id) {
    const { rows } = await pool.query(
      `SELECT i.*,
              ti."Descripcion" AS "TipoIncidenciaDesc",
              ei."Descripcion" AS "EstadoIncidenciaDesc"
       FROM "Incidencia" i
       JOIN "TipoIncidencia"   ti ON ti."Id" = i."IdTipoIncidencia"
       JOIN "EstadoIncidencia" ei ON ei."Id" = i."IdEstadoIncidencia"
       WHERE i."Id" = $1`,
      [id]
    );
    return rows[0] || null;
  }

  async save(incidencia) {
    const { rows } = await pool.query(
      `INSERT INTO "Incidencia"
         ("Descripcion","IdUsuarioCrea","IdEnvio","IdTipoIncidencia","IdEstadoIncidencia")
       VALUES ($1,$2,$3,$4,$5)
       RETURNING *`,
      [
        incidencia.descripcion, incidencia.idUsuarioCrea,
        incidencia.idEnvio, incidencia.idTipoIncidencia, incidencia.idEstadoIncidencia,
      ]
    );
    return Incidencia.reconstitute(rows[0]);
  }

  async update(incidencia) {
    const { rows } = await pool.query(
      `UPDATE "Incidencia"
       SET "Resolucion"          = $1,
           "IdEstadoIncidencia"  = $2,
           "IdUsuarioModifica"   = $3,
           "Estatus"             = $4,
           "FechaModificacion"   = NOW()
       WHERE "Id" = $5 RETURNING *`,
      [
        incidencia.resolucion, incidencia.idEstadoIncidencia,
        incidencia.idUsuarioModifica, incidencia.estatus, incidencia.id,
      ]
    );
    return rows[0] ? Incidencia.reconstitute(rows[0]) : null;
  }
}

module.exports = PostgresIncidenciaRepository;
