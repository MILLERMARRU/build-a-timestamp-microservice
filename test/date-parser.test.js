// ══ Pruebas del analizador de fechas ────────────────────

import { test } from "node:test";
import assert from "node:assert/strict";
import { createDateParser } from "../src/parsers/date-parser.js";
import { InvalidDateError } from "../src/errors/invalid-date.error.js";

process.env.TZ = "UTC";

const parser = createDateParser();

test("interpreta un entero como milisegundos Unix", () => {
  assert.equal(parser.parse("1451001600000").getTime(), 1451001600000);
  assert.equal(parser.parse("0").toISOString(), "1970-01-01T00:00:00.000Z");
  assert.equal(parser.parse("-86400000").toISOString(), "1969-12-31T00:00:00.000Z");
});

test("interpreta cadenas que entiende new Date()", () => {
  assert.equal(parser.parse("2016-12-25").getTime(), 1482624000000);
  assert.equal(parser.parse("05 October 2011").getTime(), 1317772800000);
  assert.equal(parser.parse("2015-12-25T10:30:00Z").toISOString(), "2015-12-25T10:30:00.000Z");
});

test("lanza InvalidDateError con la entrada original cuando no es una fecha", () => {
  assert.throws(
    () => parser.parse("this-is-not-a-date"),
    (error) => error instanceof InvalidDateError && error.input === "this-is-not-a-date",
  );
});

test("un timestamp fuera del rango de Date es inválido", () => {
  assert.throws(() => parser.parse("99999999999999999999"), InvalidDateError);
});

test("acepta estrategias nuevas sin modificar el analizador", () => {
  const yesterday = { canParse: (input) => input === "yesterday", parse: () => new Date(0) };
  const custom = createDateParser([yesterday]);

  assert.equal(custom.parse("yesterday").getTime(), 0);
  assert.throws(() => custom.parse("2016-12-25"), InvalidDateError);
});

test("exige al menos una estrategia", () => {
  assert.throws(() => createDateParser([]), TypeError);
});
