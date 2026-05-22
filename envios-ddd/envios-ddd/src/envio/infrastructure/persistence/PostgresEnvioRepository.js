const IEnvioRepository = require('../../domain/repositories/IEnvioRepository');
const Envio = require('../../domain/entities/Envio');
const pool  = require('../../../shared/infrastructure/pool');

class PostgresEnvioRepository extends IEnvioRepository {
  async findAll({ page = 1, limit = 20, idEstado, idTransportista } = {}) {
    const offset = (page - 1) * limit;
    const conditions = [`e."Estatus" = 1`];
    const values = [];

    if (idEstado) {
      values.push(idEstado);
      conditions.push(`e."IdEstadoEnvio" = $${values.length}`);
    }
    if (idTransportista) {
      values.push(idTransportista);
      conditions.push(`e."IdTransportista" = $${values.length}`);
    }

    values.push(limit, offset);
    const where = conditions.join(' AND ');

    const { rows } = await pool.query(
      `SELECT e.*,
              te."Descripcion" AS "TipoEnvioDesc",
              tr."Nombre"      AS "TransportistaNombre",
              ee."Descripcion" AS "EstadoEnvioDesc"
       FROM "Envio" e
       JOIN "TipoEnvio"     te ON te."Id" = e."IdTipoEnvio"
       JOIN "Transportista"  tr ON tr."Id" = e."IdTransportista"
       JOIN "EstadoEnvio"   ee ON ee."Id" = e."IdEstadoEnvio"
       WHERE ${where}
       ORDER BY e."FechaCreacion" DESC
       LIMIT $${values.length - 1} OFFSET $${values.length}`,
      values
    );
    return rows; // proyección enriquecida, no reconstituida como entidad
  }

  async findById(id) {
    const { rows } = await pool.query(
      `SELECT e.*,
              te."Descripcion"  AS "TipoEnvioDesc",
              tr."Nombre"       AS "TransportistaNombre",
              tr."UrlRastreo"   AS "UrlRastreo",
              ee."Descripcion"  AS "EstadoEnvioDesc",
              tp."Descripcion"  AS "TipoPaqueteDesc"
       FROM "Envio" e
       JOIN "TipoEnvio"     te ON te."Id" = e."IdTipoEnvio"
       JOIN "Transportista"  tr ON tr."Id" = e."IdTransportista"
       JOIN "EstadoEnvio"   ee ON ee."Id" = e."IdEstadoEnvio"
       JOIN "TipoPaquete"   tp ON tp."Id" = e."IdTipoPaquete"
       WHERE e."Id" = $1`,
      [id]
    );
    if (!rows[0]) return null;
    return rows[0]; // proyección enriquecida para lectura
  }

  async findByNumeroGuia(numeroGuia) {
    const { rows } = await pool.query(
      `SELECT * FROM "Envio" WHERE "NumeroGuia" = $1`,
      [numeroGuia]
    );
    return rows[0] ? Envio.reconstitute(rows[0]) : null;
  }

  /** Persiste un Envio recién creado */
  async save(envio) {
    const { rows } = await pool.query(
      `INSERT INTO "Envio"
         ("NumeroGuia","CostoEnvio","Notas","FechaEntregaReal",
          "IdUsuarioCrea","IdOrden","IdTipoPaquete",
          "IdTransportista","IdTipoEnvio","IdEstadoEnvio")
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
       RETURNING *`,
      [
        envio.numeroGuia, envio.costoEnvio, envio.notas, envio.fechaEntregaReal,
        envio.idUsuarioCrea, envio.idOrden, envio.idTipoPaquete,
        envio.idTransportista, envio.idTipoEnvio, envio.idEstadoEnvio,
      ]
    );
    return Envio.reconstitute(rows[0]);
  }

  /** Persiste cambios sobre un Envio existente (estado, actualización, cancelación) */
  async update(envio) {
    const { rows } = await pool.query(
      `UPDATE "Envio"
       SET "NumeroGuia"        = $1,
           "CostoEnvio"        = $2,
           "Notas"             = $3,
           "FechaEntregaReal"  = $4,
           "IdTipoPaquete"     = $5,
           "IdTransportista"   = $6,
           "IdTipoEnvio"       = $7,
           "IdEstadoEnvio"     = $8,
           "Estatus"           = $9,
           "IdUsuarioModifica" = $10,
           "FechaModificacion" = NOW()
       WHERE "Id" = $11
       RETURNING *`,
      [
        envio.numeroGuia, envio.costoEnvio, envio.notas, envio.fechaEntregaReal,
        envio.idTipoPaquete, envio.idTransportista, envio.idTipoEnvio,
        envio.idEstadoEnvio, envio.estatus, envio.idUsuarioModifica, envio.id,
      ]
    );
    return rows[0] ? Envio.reconstitute(rows[0]) : null;
  }
}

module.exports = PostgresEnvioRepository;
