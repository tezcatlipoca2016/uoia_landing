/** Never show raw server errors or echo the submitted school code. */
export function schoolAccessUnlockMessage(
  cause: unknown,
  isSpanish: boolean
): string {
  const code =
    typeof cause === "object" && cause !== null && "data" in cause
      ? (cause as { data?: { code?: string } }).data?.code
      : undefined;
  switch (code) {
    case "TOO_MANY_REQUESTS":
      return isSpanish
        ? "Demasiados intentos. Espera 15 minutos o pide ayuda a tu docente."
        : "Too many attempts. Wait 15 minutes or ask your teacher for help.";
    case "UNAUTHORIZED":
      return isSpanish
        ? "Código escolar no reconocido. Revisa las mayúsculas y minúsculas o pide el código vigente a tu docente."
        : "School code not recognized. Check capitalization or ask your teacher for the current code.";
    case "FORBIDDEN":
      return isSpanish
        ? "La conexión no pasó la verificación de seguridad. Recarga esta página e inténtalo de nuevo. Si continúa, avisa a tu docente."
        : "The connection did not pass the security check. Reload this page and try again. If it continues, tell your teacher.";
    case "PRECONDITION_FAILED":
      return isSpanish
        ? "El acceso escolar no está disponible temporalmente. Pide ayuda a tu docente; no necesitas comprar una licencia."
        : "School access is temporarily unavailable. Ask your teacher for help; you do not need to buy a license.";
    default:
      return isSpanish
        ? "No se pudo conectar con el acceso escolar. Revisa tu conexión e inténtalo de nuevo. Si continúa, avisa a tu docente."
        : "Unable to connect to school access. Check your connection and try again. If it continues, tell your teacher.";
  }
}
