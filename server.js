import express from "express";
import cors from "cors";

const app = express();

app.use(cors({ optionsSuccessStatus: 200 }));

app.use(express.static("public"));

app.get("/", (_req, res) => {
  res.sendFile(import.meta.dirname + "/views/index.html");
});

// Do not change code above this line

// ══ API de timestamps ───────────────────────────────────
// Las declaraciones import de ESM se evalúan antes que el resto del
// módulo, así que pueden ir aquí sin modificar el código de la plantilla.
import { loadConfig } from "./src/config/index.js";
import { buildTimestampRouter } from "./src/container.js";
import { notFoundHandler } from "./src/middlewares/not-found.middleware.js";
import { errorHandler } from "./src/middlewares/error-handler.middleware.js";

// Las fechas sin zona horaria ("05 October 2011") se interpretan en esta
// zona; por defecto UTC, para responder igual en cualquier servidor
process.env.TZ = loadConfig().timeZone;

app.use("/api", buildTimestampRouter());

// Siempre al final: primero las rutas inexistentes, luego los errores
app.use(notFoundHandler);
app.use(errorHandler);

// Do not change code below this line

const PORT = 8000;
const listener = app.listen(PORT, function () {
  console.log("Your app is listening on port " + listener.address().port);
});
