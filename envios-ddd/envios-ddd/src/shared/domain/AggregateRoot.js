/**
 * Base para todos los Aggregate Roots del dominio.
 * Gestiona domain events de forma desacoplada.
 */
class AggregateRoot {
  #domainEvents = [];

  pullDomainEvents() {
    const events = [...this.#domainEvents];
    this.#domainEvents = [];
    return events;
  }

  addDomainEvent(event) {
    this.#domainEvents.push(event);
  }
}

module.exports = AggregateRoot;
