// ══ Estrategia: timestamp Unix en milisegundos ──────────
// "1451001600000" se interpreta como milisegundos desde el 1 de enero
// de 1970 (UTC). Sin esta estrategia, new Date("1451001600000") sería inválido.

const INTEGER_PATTERN = /^-?\d+$/;

/** @type {import("./date-parser.js").DateParsingStrategy} */
export const unixTimestampParser = {
  canParse: (input) => INTEGER_PATTERN.test(input),
  parse: (input) => new Date(Number(input)),
};
