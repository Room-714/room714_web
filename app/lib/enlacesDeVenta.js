// Enlaces automáticos de los artículos en castellano hacia las páginas de
// venta. Se ponen al pintar el artículo (app/[lang]/blog/[slug]/page.js): lo
// guardado en la base de datos no cambia y valen para todos, los ya
// publicados y los que vengan. Puro y sin DOM: corre en el servidor.

import { path } from "./routes.mjs";

const palabra = (expresion, flags) => new RegExp(`(?<![\\p{L}\\d])(?:${expresion})(?![\\p{L}\\d])`, flags);

// Qué expresiones llevan a cada página.
const DESTINOS = [
  { clave: "softwareAMedida", re: palabra("desarrollo (?:de software )?a medida|software a medida", "iu") },
  { clave: "erpCrm", re: palabra("(?:ERP|CRM)(?: a medida)?", "u") },
  { clave: "automatizacionIa", re: palabra("automatización de procesos(?: con IA)?|agentes de IA(?: para empresas)?", "iu") },
];

// Dentro de estas etiquetas no se enlaza.
const EXCLUIDAS = new Set(["a", "h1", "h2", "h3", "h4", "h5", "h6", "code", "pre", "script", "style"]);

/** El HTML partido en etiquetas (posiciones impares) y texto (pares). */
const trozos = (html) => String(html ?? "").split(/(<[^>]+>)/);

const yaEnlaza = (html, ruta) => new RegExp(`href\\s*=\\s*["'](?:https?://(?:www\\.)?room714\\.com)?${ruta}/?["'?#]`, "i").test(html);

/**
 * Un enlace por página de venta, en la primera aparición de sus expresiones en
 * el texto corrido (ni títulos, ni código, ni dentro de otro enlace). Si el
 * artículo ya enlaza a la página, no añade otro.
 */
export function enlazarPaginasDeVenta(html) {
  if (!html) return html;
  let pendientes = DESTINOS.filter((d) => !yaEnlaza(html, path(d.clave, "es")));
  let excluidas = 0;

  const enlazar = (texto) => {
    const primero = pendientes
      .map((d) => ({ d, m: d.re.exec(texto) }))
      .filter(({ m }) => m)
      .sort((a, b) => a.m.index - b.m.index)[0];
    if (!primero) return texto;
    const { d, m } = primero;
    pendientes = pendientes.filter((p) => p !== d);
    const enlace = `<a href="${path(d.clave, "es")}" data-track="cta_click" data-track-placement="blog_texto_${d.clave}">${m[0]}</a>`;
    return texto.slice(0, m.index) + enlace + enlazar(texto.slice(m.index + m[0].length));
  };

  return trozos(html)
    .map((t, i) => {
      if (i % 2 === 0) return excluidas === 0 && pendientes.length ? enlazar(t) : t;
      const [, cierre, nombre] = t.match(/^<(\/?)([a-z][a-z0-9]*)/i) ?? [];
      if (nombre && EXCLUIDAS.has(nombre.toLowerCase())) excluidas = Math.max(0, excluidas + (cierre ? -1 : 1));
      return t;
    })
    .join("");
}

const ERP_CRM = palabra("ERP|CRM", "u");
const DE_PROCESOS = palabra("IA|inteligencia artificial|agentes?|procesos?", "giu");
/** Menciones a partir de las que un artículo «habla de» IA, agentes o procesos. */
const MENCIONES = 3;

/**
 * La página de venta más afín a un artículo, para su bloque de cierre: ERP y
 * CRM si los menciona; automatización si habla de IA, agentes o procesos (en
 * el título o al menos tres veces: «el proceso de diseño», de pasada, no
 * cuenta); software a medida en el resto.
 */
export function paginaAfin({ title, content }) {
  const texto = trozos(content).filter((_, i) => i % 2 === 0).join(" ");
  if (ERP_CRM.test(`${title} ${texto}`)) return "erpCrm";
  const veces = (t) => (String(t ?? "").match(DE_PROCESOS) ?? []).length;
  return veces(title) > 0 || veces(texto) >= MENCIONES ? "automatizacionIa" : "softwareAMedida";
}
