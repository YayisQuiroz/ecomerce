const { getPool, sql } = require('../../../../shared/infrastructure/database');

async function findByPromocion(idPromocion) {
  const pool = await getPool();
  const result = await pool
    .request()
    .input('idPromocion', sql.Int, idPromocion)
    .query('SELECT * FROM ProductoPromocion WHERE IdPromocion = @idPromocion AND Estatus = 1');
  return result.recordset;
}

async function create(data) {
  const pool = await getPool();
  const result = await pool
    .request()
    .input('Estatus',         sql.TinyInt, data.Estatus ?? 1)
    .input('IdUsuarioCrea',   sql.Int,     data.IdUsuarioCrea)
    .input('IdPromocion',     sql.Int,     data.IdPromocion)
    .input('IdProducto',      sql.Int,     data.IdProducto ?? null)
    .input('IdCategoria',     sql.Int,     data.IdCategoria ?? null)
    .input('IdMarca',         sql.Int,     data.IdMarca ?? null)
    .query(`
      INSERT INTO ProductoPromocion
        (FechaCreacion, FechaModificacion, Estatus, IdUsuarioCrea,
         IdPromocion, IdProducto, IdCategoria, IdMarca)
      OUTPUT INSERTED.*
      VALUES
        (GETDATE(), GETDATE(), @Estatus, @IdUsuarioCrea,
         @IdPromocion, @IdProducto, @IdCategoria, @IdMarca);
    `);
  return result.recordset[0];
}

async function remove(id) {
  const pool = await getPool();
  const result = await pool
    .request()
    .input('id', sql.Int, id)
    .query('DELETE FROM ProductoPromocion OUTPUT DELETED.Id WHERE Id = @id');
  return result.recordset[0] || null;
}

module.exports = { findByPromocion, create, remove };
