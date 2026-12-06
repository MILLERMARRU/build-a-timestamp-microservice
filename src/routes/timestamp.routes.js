import { Router } from "express";

// ══ Rutas de timestamps ─────────────────────────────────

/**
 * Se monta en /api. En Express 5 los parámetros opcionales se escriben
 * entre llaves: "/{:date}" atiende tanto /api como /api/2016-12-25.
 *
 * @param {{ timestampController: ReturnType<typeof import("../controllers/timestamp.controller.js").createTimestampController> }} deps
 * @returns {import("express").Router}
 */
export function createTimestampRouter({ timestampController }) {
  const router = Router();

  router.get("/{:date}", timestampController.getTimestamp);

  return router;
}
