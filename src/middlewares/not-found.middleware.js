// ══ Ruta inexistente (404) ──────────────────────────────

/** @type {import("express").RequestHandler} */
export function notFoundHandler(req, res) {
  res.status(404).json({
    error: "Not Found",
    message: `No existe la ruta ${req.method} ${req.originalUrl}`,
  });
}
