const ValueObject = require('../../../shared/domain/ValueObject');
const { DomainException } = require('../../../shared/domain/DomainException');

class NumeroGuia extends ValueObject {
  constructor(value) {
    super();
    if (value && value.length > 50) {
      throw new DomainException('NumeroGuia no puede exceder 50 caracteres.');
    }
    this.value = value ?? null;
  }

  toString() { return this.value; }
}

class CostoEnvio extends ValueObject {
  constructor(value) {
    super();
    const num = parseFloat(value);
    if (isNaN(num) || num < 0) {
      throw new DomainException('CostoEnvio debe ser un número decimal positivo.');
    }
    this.value = num;
  }

  toString() { return this.value.toString(); }
}

module.exports = { NumeroGuia, CostoEnvio };
