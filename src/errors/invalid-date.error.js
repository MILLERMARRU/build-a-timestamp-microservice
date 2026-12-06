// ══ Error de dominio: fecha inválida ────────────────────
// Permite distinguir una entrada incorrecta del usuario de un fallo
// inesperado del servidor sin depender del texto del mensaje.

export class InvalidDateError extends Error {
  /** @param {string} input Valor que no se pudo convertir en fecha */
  constructor(input) {
    super("Invalid Date");
    this.name = "InvalidDateError";
    this.input = input;
  }
}
