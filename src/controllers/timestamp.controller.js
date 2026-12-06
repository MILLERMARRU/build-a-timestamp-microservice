import { InvalidDateError } from "../errors/invalid-date.error.js";

// ══ Controlador HTTP de timestamps ──────────────────────
// Traduce la petición en una llamada al servicio y el resultado
// (o el error de dominio) en una respuesta HTTP.

/**
 * @param {{ timestampService: ReturnType<typeof import("../services/timestamp.service.js").createTimestampService> }} deps
 */
export function createTimestampController({ timestampService } = {}) {
  if (!timestampService) {
    throw new TypeError("createTimestampController necesita un timestampService");
  }

  return {
    /** @type {import("express").RequestHandler} */
    getTimestamp(req, res) {
      try {
        res.json(timestampService.getTimestamp(req.params.date));
      } catch (error) {
        // Una fecha inválida es un error del cliente (400), no del servidor
        if (error instanceof InvalidDateError) {
          res.status(400).json({ error: error.message });
          return;
        }
        // Cualquier otro error llega al manejador centralizado
        throw error;
      }
    },
  };
}
