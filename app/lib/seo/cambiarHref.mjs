// Cambia el destino de los enlaces a una página que ya no existe (pura, sin
// BD). Solo toca el valor del href: ni el texto del enlace ni el resto del
// contenido. Conserva el ancla o los parámetros que lleve detrás.
//
// Lo usa scripts/seo-enlaces-ia-empresa-a-automatizacion.mjs.

const escapar = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * `de` y `a`: rutas del sitio con idioma ("/es/incorporar-ia-empresa").
 * Reconoce el href relativo o absoluto al dominio, con o sin barra final.
 * Devuelve { contenido, cambios } con el número de enlaces cambiados.
 */
export function cambiarHref(contenido, { de, a }) {
  const html = String(contenido ?? "");
  const patron = new RegExp(
    `(\\bhref=(["']))(?:https?://(?:www\\.)?room714\\.com)?${escapar(de)}/?((?:[#?][^"']*)?)\\2`,
    "gi",
  );
  let cambios = 0;
  const nuevo = html.replace(patron, (_, antes, comilla, sufijo) => {
    cambios += 1;
    return `${antes}${a}${sufijo}${comilla}`;
  });
  return { contenido: nuevo, cambios };
}
