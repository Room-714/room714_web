// Atributos de los enlaces dentro del contenido de los posts (HTML de TipTap).
//
// - Internos (ruta que empieza por "/" o URL de room714.com): sin target ni
//   rel. Son navegación del propio sitio: un nofollow le dice a Google que no
//   siga el enlazado interno, y abrir pestaña nueva rompe la lectura.
// - Externos: pestaña nueva con rel="noopener noreferrer", sin nofollow.
//
// Lo usan el render del post (sin migrar lo guardado), la extensión Link del
// editor del admin y la salida del generador. Puro y sin DOM: corre en el
// servidor.

const ROOM714 = /^https?:\/\/(?:www\.)?room714\.com(?:[/?#]|$)/i;

export function esEnlaceInterno(href) {
  const h = String(href ?? "").trim();
  if (h.startsWith("//")) return false;
  return h.startsWith("/") || ROOM714.test(h);
}

/** Los target y rel que le tocan a un enlace. null = sin el atributo. */
export function atributosEnlace(href) {
  return esEnlaceInterno(href) ? { target: null, rel: null } : { target: "_blank", rel: "noopener noreferrer" };
}

// Un atributo de la etiqueta <a>: nombre y valor entre comillas dobles o simples.
const ATRIBUTO = (nombre) => new RegExp(`\\s+${nombre}\\s*=\\s*(?:"[^"]*"|'[^']*')`, "gi");
const HREF = /\shref\s*=\s*(?:"([^"]*)"|'([^']*)')/i;

/**
 * Reescribe target y rel de cada <a href> del HTML según atributosEnlace.
 * Los demás atributos y el texto se quedan como están.
 */
export function normalizarEnlaces(html) {
  if (!html) return html;
  return html.replace(/<a\b[^>]*>/gi, (etiqueta) => {
    const m = etiqueta.match(HREF);
    if (!m) return etiqueta;
    const { target, rel } = atributosEnlace(m[1] ?? m[2]);
    const limpia = etiqueta.replace(ATRIBUTO("target"), "").replace(ATRIBUTO("rel"), "");
    const extra = `${target ? ` target="${target}"` : ""}${rel ? ` rel="${rel}"` : ""}`;
    return limpia.replace(/\s*>$/, `${extra}>`);
  });
}
