/**
 * Base para Value Objects.
 * La igualdad se basa en valor, no en referencia.
 */
class ValueObject {
  equals(other) {
    if (other === null || other === undefined) return false;
    if (other.constructor !== this.constructor) return false;
    return JSON.stringify(this) === JSON.stringify(other);
  }
}

module.exports = ValueObject;
