const { getPool, sql } = require('../../../../shared/infrastructure/database');

// ── Helpers ──────────────────────────────────────────────────────────────────

function buildUpdateSet(fields, request) {
  const allowed = [
    'Descripcion', 'ValorDescuento', 'MontoMinimo', 'LimiteUsosTotal',
    'LimiteUsosCliente', 'Apilable', 'FechaInicio', 'FechaFin',
    'Estatus', 'IdTipoPromocion',
  ];

  const setParts = [];
  for (const key of allowed) {
    if (fields[key] !== undefined) {
      setParts.push(`${key} = @${key}`);
      request.input(key, fields[key]);
    }
  }
  return setParts;
}

// ── Queries ──────────────────────────────────────────────────────────────────

async function findAll({ page = 1, limit = 20, estatus } = {}) {
  const pool = await getPool();
  const offset = (page - 1) * limit;

  const request = pool.request();
  request.input('limit', sql.Int, limit);
  request.input('offset', sql.Int, offset);

  let where = '';
  if (estatus !== undefined) {
    where = 'WHERE Estatus = @estatus';
    request.input('estatus', sql.TinyInt, estatus);
  }

  const result = await request.query(`
    SELECT * FROM Promocion
    ${where}
    ORDER BY Id
    OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY;

    SELECT COUNT(*) AS total FROM Promocion ${where};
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
    .query('SELECT * FROM Promocion WHERE Id = @id');
  return result.recordset[0] || null;
}

async function create(data) {
  const pool = await getPool();
  const result = await pool
    .request()
    .input('Descripcion',       sql.Text,          data.Descripcion)
    .input('ValorDescuento',    sql.Decimal(10, 2), data.ValorDescuento)
    .input('MontoMinimo',       sql.Decimal(10, 2), data.MontoMinimo ?? 0)
    .input('LimiteUsosTotal',   sql.Int,            data.LimiteUsosTotal ?? null)
    .input('LimiteUsosCliente', sql.Int,            data.LimiteUsosCliente ?? 1)
    .input('Apilable',          sql.Bit,            data.Apilable ?? false)
    .input('FechaInicio',       sql.DateTime,       new Date(data.FechaInicio))
    .input('FechaFin',          sql.DateTime,       new Date(data.FechaFin))
    .input('Estatus',           sql.TinyInt,        data.Estatus ?? 1)
    .input('IdUsuarioCrea',     sql.Int,            data.IdUsuarioCrea)
    .input('IdTipoPromocion',   sql.Int,            data.IdTipoPromocion)
    .query(`
      INSERT INTO Promocion
        (Descripcion, ValorDescuento, MontoMinimo, LimiteUsosTotal,
         LimiteUsosCliente, Apilable, FechaCreacion, FechaModificacion,
         FechaInicio, FechaFin, Estatus, IdUsuarioCrea, IdTipoPromocion)
      OUTPUT INSERTED.*
      VALUES
        (@Descripcion, @ValorDescuento, @MontoMinimo, @LimiteUsosTotal,
         @LimiteUsosCliente, @Apilable, GETDATE(), GETDATE(),
         @FechaInicio, @FechaFin, @Estatus, @IdUsuarioCrea, @IdTipoPromocion);
    `);
  return result.recordset[0];
}

async function update(id, data) {
  const pool = await getPool();
  const request = pool.request().input('id', sql.Int, id);
  request.input('IdUsuarioModifica', sql.Int, data.IdUsuarioModifica);

  const setParts = buildUpdateSet(data, request);
  if (!setParts.length) return null;

  setParts.push('FechaModificacion = GETDATE()', 'IdUsuarioModifica = @IdUsuarioModifica');

  const result = await request.query(`
    UPDATE Promocion SET ${setParts.join(', ')}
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
    .query('DELETE FROM Promocion OUTPUT DELETED.Id WHERE Id = @id');
  return result.recordset[0] || null;
}

module.exports = { findAll, findById, create, update, remove };
