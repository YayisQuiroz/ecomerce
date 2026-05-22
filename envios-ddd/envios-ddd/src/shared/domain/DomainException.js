class DomainException extends Error {
  constructor(message, statusCode = 422) {
    super(message);
    this.name = 'DomainException';
    this.status = statusCode;
  }
}

class NotFoundException extends DomainException {
  constructor(entity) {
    super(`${entity} no encontrado.`, 404);
    this.name = 'NotFoundException';
  }
}

module.exports = { DomainException, NotFoundException };
