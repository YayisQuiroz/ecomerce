/**
 * Puerto del repositorio de Envío.
 * Define el contrato que debe cumplir cualquier implementación de infraestructura.
 * El dominio depende de esta abstracción, nunca de la implementación concreta.
 */
class IEnvioRepository {
  /** @returns {Promise<object[]>} */
  async findAll({ page, limit, idEstado, idTransportista } = {}) {
    throw new Error('Not implemented');
  }

  /** @returns {Promise<Envio|null>} */
  async findById(id) {
    throw new Error('Not implemented');
  }

  /** @returns {Promise<Envio|null>} */
  async findByNumeroGuia(numeroGuia) {
    throw new Error('Not implemented');
  }

  /** @returns {Promise<Envio>} */
  async save(envio) {
    throw new Error('Not implemented');
  }

  /** @returns {Promise<Envio>} */
  async update(envio) {
    throw new Error('Not implemented');
  }
}

module.exports = IEnvioRepository;
