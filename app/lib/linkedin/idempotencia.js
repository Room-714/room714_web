// Idempotencia de las publicaciones automáticas en LinkedIn (diciembre de 2026).
//
// El 19/11/2026 el calendario antiguo de tomas publicó en la página de empresa
// la toma 2 del artículo del miércoles, y el 20/11 la publicación automática
// nueva eligió el mismo artículo y la misma toma: solo miraba LinkedInEnvio,
// y lo enviado por el calendario antiguo (LinkedInVariant.sent) o por el
// flujo de aprobación (Post.linkedinPublicadoAt) no estaba ahí.
//
// Regla: en un canal no se publica nada si en los últimos VENTANA_DIAS ya
// salió en ese mismo canal el mismo post de origen o el mismo texto. Cuentan
// los tres registros de lo publicado; leerEstado los trae en su única consulta
// (columna "publicadas"). El otro canal no cuenta: que el perfil y la página
// de empresa compartan artículo es deliberado.

export const VENTANA_DIAS = 14;
export const VENTANA_MS = VENTANA_DIAS * 86_400_000;

// json_agg devuelve los timestamp sin zona; en la BD están en UTC.
const fechaUtc = (v) =>
  v == null ? null : new Date(/[zZ]|[+-]\d\d:?\d\d$/.test(v) ? v : `${v}Z`);

/**
 * Texto comparable: sin enlaces (el de empresa lleva UTM que cambia), sin
 * distinguir mayúsculas y con los espacios colapsados.
 */
export function normalizarTexto(texto) {
  return String(texto ?? "")
    .normalize("NFC")
    .replace(/https?:\/\/\S+/g, " ")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Filas de la columna "publicadas" de leerEstado → { canal, postId, texto, fecha }.
 * Las tomas enviadas (LinkedInVariant.sent) son todas del calendario antiguo,
 * que no guardaba canal: desde el 19/11/2026 nada marca una toma como enviada.
 * En aquel calendario (lunes, miércoles y su plan de respaldo) la toma 2 era
 * siempre la de la página de empresa y la 1 y la 3 las del perfil. No se usa
 * linkedinSchedule.js porque ya describe el calendario nuevo.
 */
export function normalizarPublicadas(filas = []) {
  return filas
    .map((f) => {
      let canal = f.canal ?? null;
      if (!canal && f.variant != null) {
        canal = Number(f.variant) === 2 ? "EMPRESA" : "PERSONAL";
      }
      return {
        canal,
        postId: f.postId ?? null,
        texto: f.texto ?? null,
        fecha: f.fecha instanceof Date ? f.fecha : fechaUtc(f.fecha),
      };
    })
    .filter((p) => p.canal && p.fecha);
}

const enVentana = (p, canal, ahora) =>
  p.canal === canal && p.fecha <= ahora && ahora.getTime() - p.fecha.getTime() < VENTANA_MS;

/** Ids de los posts publicados en el canal dentro de la ventana. */
export function postsPublicadosRecientes(publicadas = [], canal, ahora = new Date()) {
  return new Set(
    publicadas.filter((p) => enVentana(p, canal, ahora) && p.postId != null).map((p) => Number(p.postId)),
  );
}

/**
 * Motivo por el que la publicación sería un duplicado, o null si se puede
 * publicar. `canal`: "EMPRESA" | "PERSONAL".
 */
export function publicacionRepetida({ canal, postId, texto, publicadas = [], ahora = new Date() }) {
  const recientes = publicadas.filter((p) => enVentana(p, canal, ahora));
  if (postId != null && recientes.some((p) => Number(p.postId) === Number(postId))) {
    return `El post ${postId} ya se publicó en este canal en los últimos ${VENTANA_DIAS} días (mismo post de origen)`;
  }
  const normal = normalizarTexto(texto);
  if (normal && recientes.some((p) => normalizarTexto(p.texto) === normal)) {
    return `Ese mismo texto ya se publicó en este canal en los últimos ${VENTANA_DIAS} días (mismo texto)`;
  }
  return null;
}
