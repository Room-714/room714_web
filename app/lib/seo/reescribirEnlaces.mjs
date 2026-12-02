// Reescritura de enlaces internos a un post fusionado (pura, sin BD).
//
// Cuando un post se fusiona en otro y se redirige con una 301, los enlaces que
// otros posts tenían hacia él siguen funcionando, pero con un salto de más. Esto
// los cambia para que apunten directamente al destino. En el propio destino,
// un enlace al post fusionado acabaría enlazándolo a sí mismo: ahí se quita el
// enlace y se deja el texto.
//
// Lo usa scripts/seo-enlaces-construir-antes-de-validar.mjs.

const escapar = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// El valor del href: ruta relativa o absoluta al dominio, con o sin barra
// final. El ancla o los parámetros que lleve detrás van en un grupo aparte
// (SUFIJO) para conservarlos.
function patronHref(lang, slug) {
  return `(?:https?://(?:www\\.)?room714\\.com)?/${lang}/blog/${escapar(slug)}/?`;
}
const SUFIJO = `((?:[#?][^"']*)?)`;

const sinEtiquetas = (s) => s.replace(/<[^>]*>/g, "");

/**
 * `origen` y `destino`: { es, en } con los slugs. `esDestino`: el contenido es
 * del post de destino (se quitan los enlaces en vez de redirigirlos).
 * Devuelve { contenido, cambios: [{ tipo: "redirigido" | "quitado", texto }] }.
 */
export function reescribirEnlaces(contenido, { origen, destino, esDestino = false }) {
  let html = String(contenido ?? "");
  const cambios = [];

  for (const lang of ["es", "en"]) {
    if (!origen[lang]) continue;
    const href = patronHref(lang, origen[lang]);

    if (esDestino) {
      // <a ... href="…origen…" ...>texto</a> → texto
      const enlace = new RegExp(`<a\\b[^>]*\\bhref=(["'])${href}${SUFIJO}\\1[^>]*>([\\s\\S]*?)</a>`, "gi");
      html = html.replace(enlace, (_, _q, _sufijo, texto) => {
        cambios.push({ tipo: "quitado", texto: sinEtiquetas(texto) });
        return texto;
      });
    } else {
      const atributo = new RegExp(`(\\bhref=(["']))${href}${SUFIJO}(\\2)`, "gi");
      html = html.replace(atributo, (_, antes, _q, sufijo, despues, offset, todo) => {
        const texto = todo.slice(offset).match(/^[^>]*>([\s\S]*?)<\/a>/i)?.[1] ?? "";
        cambios.push({ tipo: "redirigido", texto: sinEtiquetas(texto) });
        return `${antes}/${lang}/blog/${destino[lang]}${sufijo}${despues}`;
      });
    }
  }

  return { contenido: html, cambios };
}
