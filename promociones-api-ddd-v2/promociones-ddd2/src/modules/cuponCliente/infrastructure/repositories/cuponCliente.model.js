const { getPool, sql } = require('../../../../shared/infrastructure/database');

async function findAll({ page = 1, limit = 20, idCliente, idCupon } = {}) {
  const pool = await getPool();
  const offset = (page - 1) * limit;
  const request = pool.request()
    .input('limit',  sql.Int, limit)
    .input('offset', sql.Int, offset);

  const conditions = [];
  if (idCliente) { conditions.push('cc.IdCliente = @idCliente'); request.input('idCliente', sql.Int, idCliente); }
  if (idCupon)   { conditions.push('cc.IdCupon = @idCupon');     request.input('idCupon',   sql.Int, idCupon); }
  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const result = await request.query(`
    SELECT cc.*, c.Codigo, c.UsosActuales, c.LimiteUsos, c.IdPromocion
    FROM CuponCliente cc
    JOIN Cupon c ON c.Id = cc.IdCupon
    ${where}
    ORDER BY cc.Id DESC
    OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY;

    SELECT COUNT(*) AS total FROM CuponCliente cc ${where};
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
    .input('id', sql.Int, id)
    .query(`
      SELECT cc.*, c.Codigo, c.UsosActuales, c.LimiteUsos, c.IdPromocion
      FROM CuponCliente cc
      JOIN Cupon c ON c.Id = cc.IdCupon
      WHERE cc.Id = @id
    `);
  return result.recordset[0] || null;
}

async function findByClienteYCupon(idCliente, idCupon) {
  const pool = await getPool();
  const result = await pool
    .request()
    .input('idCliente', sql.Int, idCliente)
    .input('idCupon',   sql.Int, idCupon)
    .query('SELECT * FROM CuponCliente WHERE IdCliente = @idCliente AND IdCupon = @idCupon');
  return result.recordset[0] || null;
}

async function create(data) {
  const pool = await getPool();
  const result = await pool
    .request()
    .input('Estatus',       sql.TinyInt, data.Estatus ?? 1)
    .input('IdUsuarioCrea', sql.Int,     data.IdUsuarioCrea)
    .input('IdCupon',       sql.Int,     data.IdCupon)
    .input('IdCliente',     sql.Int,     data.IdCliente)
    .query(`
      INSERT INTO CuponCliente
        (FechaCreacion, FechaModificacion, Estatus, IdUsuarioCrea, IdCupon, IdCliente)
      OUTPUT INSERTED.*
      VALUES (GETDATE(), GETDATE(), @Estatus, @IdUsuarioCrea, @IdCupon, @IdCliente);
    `);
  return result.recordset[0];
}

async function updateEstatus(id, estatus, idUsuarioModifica) {
  const pool = await getPool();
  const result = await pool
    .request()
    .input('id',                sql.Int,     id)
    .input('Estatus',           sql.TinyInt, estatus)
    .input('IdUsuarioModifica', sql.Int,     idUsuarioModifica)
    .query(`
      UPDATE CuponCliente
      SET Estatus = @Estatus, FechaModificacion = GETDATE(), IdUsuarioModifica = @IdUsuarioModifica
      OUTPUT INSERTED.*
      WHERE Id = @id;
    `);
  return result.recordset[0] || null;
}

async function remove(id) {
  const pool = await getPool();
  const result = await pool
    .request()
    .input('id', sql.Int, id)
    .query('DELETE FROM CuponCliente OUTPUT DELETED.Id WHERE Id = @id');
  return result.recordset[0] || null;
}

module.exports = { findAll, findById, findByClienteYCupon, create, updateEstatus, remove };
