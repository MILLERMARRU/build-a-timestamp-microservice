// ══ Manejo centralizado de errores ──────────────────────
// Express lo reconoce como manejador de errores porque recibe 4 argumentos.

/** @type {import("express").ErrorRequestHandler} */
export function errorHandler(error, req, res, next) {
  // Si la respuesta ya empezó a enviarse, Express debe cerrar la conexión
  if (res.headersSent) {
    return next(error);
  }

  console.error(error);
  return res.status(500).json({ error: "Internal Server Error" });
}
