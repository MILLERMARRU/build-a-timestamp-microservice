// ══ Estrategia: cadena de fecha ─────────────────────────
// Acepta cualquier formato que entienda new Date(): ISO 8601
// ("2016-12-25"), textos como "05 October 2011", etc.

/** @type {import("./date-parser.js").DateParsingStrategy} */
export const dateStringParser = {
  canParse: () => true,
  parse: (input) => new Date(input),
};
