import { systemClock } from "../clock/system-clock.js";

// ══ Servicio de timestamps ──────────────────────────────
// Convierte la entrada en { unix, utc }. No sabe nada de HTTP: recibe
// el analizador y el reloj por parámetro.

/**
 * @typedef {object} Timestamp
 * @property {number} unix Milisegundos desde el 1 de enero de 1970 (UTC)
 * @property {string} utc  Fecha en formato "Thu, 01 Jan 1970 00:00:00 GMT"
 */

/**
 * @param {{
 *   dateParser: { parse: (input: string) => Date },
 *   clock?: import("../clock/system-clock.js").Clock,
 * }} deps
 */
export function createTimestampService({ dateParser, clock = systemClock } = {}) {
  if (!dateParser || typeof dateParser.parse !== "function") {
    throw new TypeError("createTimestampService necesita un dateParser con parse()");
  }

  return {
    /**
     * Sin entrada devuelve la hora actual.
     *
     * @param {string | undefined} input
     * @returns {Timestamp}
     * @throws {import("../errors/invalid-date.error.js").InvalidDateError}
     */
    getTimestamp(input) {
      const date = input === undefined || input === "" ? clock.now() : dateParser.parse(input);

      return { unix: date.getTime(), utc: date.toUTCString() };
    },
  };
}
