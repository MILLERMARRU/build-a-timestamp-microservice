import { InvalidDateError } from "../errors/invalid-date.error.js";
import { unixTimestampParser } from "./unix-timestamp.parser.js";
import { dateStringParser } from "./date-string.parser.js";

// ══ Analizador de fechas ────────────────────────────────

/**
 * Contrato de cada estrategia de análisis.
 *
 * @typedef {object} DateParsingStrategy
 * @property {(input: string) => boolean} canParse Indica si la estrategia reconoce el formato
 * @property {(input: string) => Date} parse Convierte la entrada en una fecha (puede ser inválida)
 */

/** Orden por defecto: de la regla más específica a la más general */
export const DEFAULT_STRATEGIES = Object.freeze([unixTimestampParser, dateStringParser]);

/**
 * Crea un analizador que prueba las estrategias en orden y usa la primera
 * que reconoce la entrada. Un formato nuevo se agrega con otra estrategia,
 * sin modificar este archivo.
 *
 * @param {readonly DateParsingStrategy[]} [strategies=DEFAULT_STRATEGIES]
 */
export function createDateParser(strategies = DEFAULT_STRATEGIES) {
  if (!Array.isArray(strategies) || strategies.length === 0) {
    throw new TypeError("createDateParser necesita al menos una estrategia");
  }

  return {
    /**
     * @param {string} input
     * @returns {Date}
     * @throws {InvalidDateError} Si ninguna estrategia produce una fecha válida
     */
    parse(input) {
      const strategy = strategies.find((candidate) => candidate.canParse(input));
      const date = strategy?.parse(input);

      if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
        throw new InvalidDateError(input);
      }
      return date;
    },
  };
}
