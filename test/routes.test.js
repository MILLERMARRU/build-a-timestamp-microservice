// ══ Pruebas de integración de la API ────────────────────
// Montan el router en una app de prueba con un reloj fijo, la levantan
// en un puerto libre y hacen peticiones HTTP reales.

import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import express from "express";
import { buildTimestampRouter } from "../src/container.js";
import { notFoundHandler } from "../src/middlewares/not-found.middleware.js";
import { errorHandler } from "../src/middlewares/error-handler.middleware.js";

// Igual que server.js con la configuración por defecto
process.env.TZ = "UTC";

const FIXED_NOW = new Date("2020-01-01T00:00:00Z");

function createTestApp(overrides = {}) {
  return express()
    .use("/api", buildTimestampRouter({ clock: { now: () => FIXED_NOW }, ...overrides }))
    .use(notFoundHandler)
    .use(errorHandler);
}

/** Levanta una app en un puerto aleatorio y devuelve su URL base */
async function startServer(app) {
  const server = await new Promise((resolve, reject) => {
    const instance = app.listen(0, (error) => (error ? reject(error) : resolve(instance)));
  });
  return { server, baseUrl: `http://localhost:${server.address().port}` };
}

function stopServer(server) {
  server.closeAllConnections();
  return new Promise((resolve) => server.close(resolve));
}

let server;
let baseUrl;

before(async () => {
  ({ server, baseUrl } = await startServer(createTestApp()));
});

after(() => stopServer(server));

async function getJson(path) {
  const response = await fetch(`${baseUrl}${path}`);
  assert.match(response.headers.get("content-type"), /application\/json/);
  return { status: response.status, body: await response.json() };
}

const validDates = [
  ["/api/2016-12-25", 1482624000000, "Sun, 25 Dec 2016 00:00:00 GMT"],
  ["/api/1451001600000", 1451001600000, "Fri, 25 Dec 2015 00:00:00 GMT"],
  ["/api/05%20October%202011", 1317772800000, "Wed, 05 Oct 2011 00:00:00 GMT"],
];

for (const [path, unix, utc] of validDates) {
  test(`GET ${decodeURIComponent(path)} responde unix y utc`, async () => {
    const { status, body } = await getJson(path);

    assert.equal(status, 200);
    assert.deepEqual(body, { unix, utc });
  });
}

test("una fecha inválida responde 400 con { error: 'Invalid Date' }", async () => {
  const { status, body } = await getJson("/api/this-is-not-a-date");

  assert.equal(status, 400);
  assert.deepEqual(body, { error: "Invalid Date" });
});

test("sin fecha responde la hora actual en /api y /api/", async () => {
  const expected = { unix: FIXED_NOW.getTime(), utc: FIXED_NOW.toUTCString() };

  for (const path of ["/api", "/api/"]) {
    const { status, body } = await getJson(path);
    assert.equal(status, 200);
    assert.deepEqual(body, expected, path);
  }
});

test("una ruta inexistente responde 404 en JSON", async () => {
  const { status, body } = await getJson("/api/2016-12-25/extra");

  assert.equal(status, 404);
  assert.equal(body.error, "Not Found");
});

test("un error inesperado responde 500 sin exponer detalles", async (t) => {
  t.mock.method(console, "error", () => {});
  const brokenStrategy = {
    canParse: () => true,
    parse: () => {
      throw new Error("fallo interno");
    },
  };
  const broken = await startServer(createTestApp({ strategies: [brokenStrategy] }));

  try {
    const response = await fetch(`${broken.baseUrl}/api/2016-12-25`);
    assert.equal(response.status, 500);
    assert.deepEqual(await response.json(), { error: "Internal Server Error" });
  } finally {
    await stopServer(broken.server);
  }
});
