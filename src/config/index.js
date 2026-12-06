// ══ Configuración de la aplicación ──────────────────────

export const DEFAULT_TIME_ZONE = "UTC";

/**
 * Comprueba que la zona horaria exista en la base de datos IANA.
 * Intl.DateTimeFormat lanza un RangeError si no la reconoce.
 *
 * @param {string} timeZone
 */
function isValidTimeZone(timeZone) {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone });
    return true;
  } catch {
    return false;
  }
}

/**
 * Lee la configuración desde las variables de entorno.
 *
 * TIME_ZONE define cómo se interpretan las fechas sin zona horaria
 * ("05 October 2011"). Si falta o no es válida, se usa UTC, así la API
 * responde lo mismo en cualquier servidor.
 *
 * @param {NodeJS.ProcessEnv} [env=process.env]
 * @returns {Readonly<{ timeZone: string }>}
 */
export function loadConfig(env = process.env) {
  const timeZone = env.TIME_ZONE?.trim();

  return Object.freeze({
    timeZone: timeZone && isValidTimeZone(timeZone) ? timeZone : DEFAULT_TIME_ZONE,
  });
}
