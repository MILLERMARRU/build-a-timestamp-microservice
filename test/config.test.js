// ══ Pruebas de la configuración ─────────────────────────

import { test } from "node:test";
import assert from "node:assert/strict";
import { loadConfig, DEFAULT_TIME_ZONE } from "../src/config/index.js";

test("usa UTC cuando TIME_ZONE no está definida", () => {
  assert.equal(DEFAULT_TIME_ZONE, "UTC");
  assert.equal(loadConfig({}).timeZone, "UTC");
});

test("usa TIME_ZONE cuando es una zona IANA válida", () => {
  assert.equal(loadConfig({ TIME_ZONE: "America/Lima" }).timeZone, "America/Lima");
});

test("vuelve a UTC cuando TIME_ZONE no es válida", () => {
  for (const TIME_ZONE of ["Mars/Olympus", "", "   "]) {
    assert.equal(loadConfig({ TIME_ZONE }).timeZone, "UTC", `TIME_ZONE=${JSON.stringify(TIME_ZONE)}`);
  }
});

test("la configuración no se puede modificar", () => {
  assert.ok(Object.isFrozen(loadConfig({})));
});
