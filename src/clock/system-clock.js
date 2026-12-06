// ══ Reloj del sistema ───────────────────────────────────
// El servicio pide la hora actual a un reloj en lugar de llamar a
// new Date() directamente; así las pruebas pueden usar una hora fija.

/**
 * @typedef {object} Clock
 * @property {() => Date} now
 */

/** @type {Clock} */
export const systemClock = Object.freeze({
  now: () => new Date(),
});
