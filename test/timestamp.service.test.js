// ══ Pruebas unitarias del servicio ──────────────────────
// Usan un reloj fijo y un analizador falso: el servicio no depende
// de la hora real ni de cómo se interpretan las fechas.

import { test } from "node:test";
import assert from "node:assert/strict";
import { createTimestampService } from "../src/services/timestamp.service.js";
import { InvalidDateError } from "../src/errors/invalid-date.error.js";

const fixedClock = { now: () => new Date("2020-01-01T00:00:00Z") };
const fakeParser = { parse: () => new Date(1451001600000) };

test("convierte la fecha analizada en { unix, utc }", () => {
  const service = createTimestampService({ dateParser: fakeParser, clock: fixedClock });

  assert.deepEqual(service.getTimestamp("cualquier-cosa"), {
    unix: 1451001600000,
    utc: "Fri, 25 Dec 2015 00:00:00 GMT",
  });
});

test("sin entrada usa la hora del reloj", () => {
  const service = createTimestampService({ dateParser: fakeParser, clock: fixedClock });
  const expected = { unix: 1577836800000, utc: "Wed, 01 Jan 2020 00:00:00 GMT" };

  assert.deepEqual(service.getTimestamp(undefined), expected);
  assert.deepEqual(service.getTimestamp(""), expected);
});

test("propaga InvalidDateError del analizador", () => {
  const failingParser = {
    parse: (input) => {
      throw new InvalidDateError(input);
    },
  };
  const service = createTimestampService({ dateParser: failingParser, clock: fixedClock });

  assert.throws(() => service.getTimestamp("abc"), InvalidDateError);
});

test("usa el reloj del sistema cuando no recibe uno", () => {
  const service = createTimestampService({ dateParser: fakeParser });
  const before = Date.now();
  const { unix } = service.getTimestamp(undefined);

  assert.ok(unix >= before && unix <= Date.now());
});

test("lanza un TypeError si no recibe un analizador válido", () => {
  assert.throws(() => createTimestampService(), TypeError);
  assert.throws(() => createTimestampService({ dateParser: {} }), TypeError);
});
