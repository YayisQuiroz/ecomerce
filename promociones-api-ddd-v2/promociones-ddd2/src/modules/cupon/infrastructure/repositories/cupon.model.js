const { getPool, sql } = require('../../../../shared/infrastructure/database');

async function findAll({ page = 1, limit = 20, idPromocion } = {}) {
  const pool = await getPool();
  const offset = (page - 1) * limit;
  const request = pool.request()
    .input('limit', sql.Int, limit)
    .input('offset', sql.Int, offset);

  let where = '';
  if (idPromocion) {
    where = 'WHERE c.IdPromocion = @idPromocion';
    request.input('idPromocion', sql.Int, idPromocion);
  }

  const result = await request.query(`
    SELECT c.*, p.Descripcion AS DescripcionPromocion
    FROM Cupon c
    JOIN Promocion p ON p.Id = c.IdPromocion
    ${where}
    ORDER BY c.Id
    OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY;

    SELECT COUNT(*) AS total FROM Cupon c ${where};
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
      SELECT c.*, p.Descripcion AS DescripcionPromocion
      FROM Cupon c
      JOIN Promocion p ON p.Id = c.IdPromocion
      WHERE c.Id = @id
    `);
  return result.recordset[0] || null;
}

async function findByCodigo(codigo) {
  const pool = await getPool();
  const result = await pool
    .request()
    .input('codigo', sql.VarChar(30), codigo)
    .query(`
      SELECT c.*, p.Descripcion AS DescripcionPromocion,
             p.ValorDescuento, p.MontoMinimo, p.FechaInicio,
             p.FechaFin, p.IdTipoPromocion, p.Apilable
      FROM Cupon c
      JOIN Promocion p ON p.Id = c.IdPromocion
      WHERE c.Codigo = @codigo AND c.Estatus = 1
    `);
  return result.recordset[0] || null;
}

async function create(data) {
  const pool = await getPool();
  const result = await pool
    .request()
    .input('Codigo',          sql.VarChar(30), data.Codigo)
    .input('LimiteUsos',      sql.Int,         data.LimiteUsos ?? null)
    .input('Estatus',         sql.TinyInt,     data.Estatus ?? 1)
    .input('IdUsuarioCrea',   sql.Int,         data.IdUsuarioCrea)
    .input('IdCuponCliente',  sql.Int,         data.IdCuponCliente)
    .input('IdPromocion',     sql.Int,         data.IdPromocion)
    .query(`
      INSERT INTO Cupon
        (Codigo, UsosActuales, LimiteUsos, FechaCreacion, FechaModificacion,
         Estatus, IdUsuarioCrea, IdCuponCliente, IdPromocion)
      OUTPUT INSERTED.*
      VALUES
        (@Codigo, 0, @LimiteUsos, GETDATE(), GETDATE(),
         @Estatus, @IdUsuarioCrea, @IdCuponCliente, @IdPromocion);
    `);
  return result.recordset[0];
}

async function update(id, data) {
  const pool = await getPool();
  const result = await pool
    .request()
    .input('id',                sql.Int,     id)
    .input('Estatus',           sql.TinyInt, data.Estatus)
    .input('LimiteUsos',        sql.Int,     data.LimiteUsos ?? null)
    .input('IdUsuarioModifica', sql.Int,     data.IdUsuarioModifica)
    .query(`
      UPDATE Cupon
      SET Estatus           = @Estatus,
          LimiteUsos        = @LimiteUsos,
          FechaModificacion = GETDATE(),
          IdUsuarioModifica = @IdUsuarioModifica
      OUTPUT INSERTED.*
      WHERE Id = @id;
    `);
  return result.recordset[0] || null;
}

async function incrementarUso(id) {
  const pool = await getPool();
  const result = await pool
    .request()
    .input('id', sql.Int, id)
    .query(`
      UPDATE Cupon
      SET UsosActuales = UsosActuales + 1, FechaModificacion = GETDATE()
      OUTPUT INSERTED.*
      WHERE Id = @id;
    `);
  return result.recordset[0] || null;
}

async function decrementarUso(id) {
  const pool = await getPool();
  const result = await pool
    .request()
    .input('id', sql.Int, id)
    .query(`
      UPDATE Cupon
      SET UsosActuales = CASE WHEN UsosActuales > 0 THEN UsosActuales - 1 ELSE 0 END,
          FechaModificacion = GETDATE()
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
    .query('DELETE FROM Cupon OUTPUT DELETED.Id WHERE Id = @id');
  return result.recordset[0] || null;
}

module.exports = { findAll, findById, findByCodigo, create, update, incrementarUso, decrementarUso, remove };
