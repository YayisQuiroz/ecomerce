const pool = require('../../../shared/infrastructure/pool');
const CatalogoItem = require('../../domain/entities/CatalogoItem');

/**
 * Fábrica de repositorio para tablas catálogo.
 * extraKeys: columnas adicionales a persistir (ej: 'Nombre', 'UrlRastreo')
 */
function makePostgresCatalogoRepository(tabla, extraKeys = []) {
  const t = `"${tabla}"`;

  return {
    async findAll() {
      const { rows } = await pool.query(
        `SELECT * FROM ${t} WHERE "Estatus" = 1 ORDER BY "Descripcion"`
      );
      return rows;
    },

    async findById(id) {
      const { rows } = await pool.query(`SELECT * FROM ${t} WHERE "Id" = $1`, [id]);
      return rows[0] || null;
    },

    async save(item) {
      const keys   = ['Descripcion', 'IdUsuarioCrea', ...extraKeys];
      const values = [item.descripcion, item.idUsuarioCrea, ...extraKeys.map(k => item.extra[k])];
      const cols   = keys.map(k => `"${k}"`).join(', ');
      const params = values.map((_, i) => `$${i + 1}`).join(', ');

      const { rows } = await pool.query(
        `INSERT INTO ${t} (${cols}) VALUES (${params}) RETURNING *`, values
      );
      return CatalogoItem.reconstitute(rows[0], extraKeys);
    },

    async update(item) {
      const fields = ['Descripcion', ...extraKeys, 'IdUsuarioModifica'];
      const values = [item.descripcion, ...extraKeys.map(k => item.extra[k]), item.idUsuarioModifica];
      const sets   = fields.map((k, i) => `"${k}" = $${i + 1}`).join(', ');
      values.push(item.id);

      const { rows } = await pool.query(
        `UPDATE ${t} SET ${sets}, "FechaModificacion" = NOW()
         WHERE "Id" = $${values.length} RETURNING *`,
        values
      );
      return rows[0] ? CatalogoItem.reconstitute(rows[0], extraKeys) : null;
    },
  };
}

module.exports = makePostgresCatalogoRepository;
