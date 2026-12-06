import { createDateParser, DEFAULT_STRATEGIES } from "./parsers/date-parser.js";
import { systemClock } from "./clock/system-clock.js";
import { createTimestampService } from "./services/timestamp.service.js";
import { createTimestampController } from "./controllers/timestamp.controller.js";
import { createTimestampRouter } from "./routes/timestamp.routes.js";

// ══ Contenedor de dependencias ──────────────────────────
// Único lugar donde se crean y conectan las piezas. Cada capa recibe
// lo que necesita, así las pruebas pueden reemplazar el reloj o las
// estrategias de análisis sin tocar el resto.

/**
 * @param {{
 *   clock?: import("./clock/system-clock.js").Clock,
 *   strategies?: readonly import("./parsers/date-parser.js").DateParsingStrategy[],
 * }} [overrides]
 * @returns {import("express").Router}
 */
export function buildTimestampRouter({ clock = systemClock, strategies = DEFAULT_STRATEGIES } = {}) {
  const dateParser = createDateParser(strategies);
  const timestampService = createTimestampService({ dateParser, clock });
  const timestampController = createTimestampController({ timestampService });

  return createTimestampRouter({ timestampController });
}
