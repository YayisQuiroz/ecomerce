const { getPool, sql } = require('../../../../shared/infrastructure/database');

async function findAll({ page = 1, limit = 20, idPromocion, idCliente } = {}) {
  const pool = await getPool();
  const offset = (page - 1) * limit;
  const request = pool.request()
    .input('limit', sql.Int, limit)
    .input('offset', sql.Int, offset);

  const conditions = [];
  if (idPromocion) { conditions.push('IdPromocion = @idPromocion'); request.input('idPromocion', sql.Int, idPromocion); }
  if (idCliente)   { conditions.push('IdCliente = @idCliente');     request.input('idCliente',   sql.Int, idCliente); }
  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const result = await request.query(`
    SELECT * FROM UsoPromocion ${where}
    ORDER BY Id DESC
    OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY;

    SELECT COUNT(*) AS total FROM UsoPromocion ${where};
  `);

  return {
    data: result.recordsets[0],
    total: result.recordsets[1][0].total,
    page,
    limit,
  };
}

async function findById(id) {
  const pool = await getPool();
  const result = await pool
    .request()
    .input('id', sql.BigInt, id)
    .query('SELECT * FROM UsoPromocion WHERE Id = @id');
  return result.recordset[0] || null;
}

async function create(data) {
  const pool = await getPool();
  const result = await pool
    .request()
    .input('MontoOriginal',   sql.Decimal(12, 2), data.MontoOriginal)
    .input('MontoDescuento',  sql.Decimal(12, 2), data.MontoDescuento)
    .input('MontoFinal',      sql.Decimal(12, 2), data.MontoFinal)
    .input('Canal',           sql.VarChar(20),    data.Canal ?? null)
    .input('FechaAplicacion', sql.DateTime,       new Date(data.FechaAplicacion))
    .input('Estatus',         sql.TinyInt,        data.Estatus ?? 1)
    .input('IdUsuarioCrea',   sql.Int,            data.IdUsuarioCrea)
    .input('IdPromocion',     sql.Int,            data.IdPromocion)
    .input('IdCupon',         sql.Int,            data.IdCupon ?? null)
    .input('IdCliente',       sql.Int,            data.IdCliente)
    .input('IdOrden',         sql.Int,            data.IdOrden)
    .query(`
      INSERT INTO UsoPromocion
        (MontoOriginal, MontoDescuento, MontoFinal, Canal, FechaCreacion,
         FechaModificacion, FechaAplicacion, Estatus, IdUsuarioCrea,
         IdPromocion, IdCupon, IdCliente, IdOrden)
      OUTPUT INSERTED.*
      VALUES
        (@MontoOriginal, @MontoDescuento, @MontoFinal, @Canal, GETDATE(),
         GETDATE(), @FechaAplicacion, @Estatus, @IdUsuarioCrea,
         @IdPromocion, @IdCupon, @IdCliente, @IdOrden);
    `);
  return result.recordset[0];
}

async function countUsosPorCliente(idPromocion, idCliente) {
  const pool = await getPool();
  const result = await pool
    .request()
    .input('idPromocion', sql.Int, idPromocion)
    .input('idCliente',   sql.Int, idCliente)
    .query(`
      SELECT COUNT(*) AS usos
      FROM UsoPromocion
      WHERE IdPromocion = @idPromocion AND IdCliente = @idCliente AND Estatus = 1
    `);
  return result.recordset[0].usos;
}

async function anular(id, idUsuarioModifica) {
  const pool = await getPool();
  const result = await pool
    .request()
    .input('id',                sql.BigInt, id)
    .input('IdUsuarioModifica', sql.Int,    idUsuarioModifica)
    .query(`
      UPDATE UsoPromocion
      SET Estatus = 0, FechaModificacion = GETDATE(), IdUsuarioModifica = @IdUsuarioModifica
      OUTPUT INSERTED.*
      WHERE Id = @id;
    `);
  return result.recordset[0] || null;
}

module.exports = { findAll, findById, create, countUsosPorCliente, anular };
