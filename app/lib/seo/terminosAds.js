// Temas del blog a partir del informe "Términos de búsqueda" de Google Ads.
// Lo usa scripts/seo-temas-desde-ads.mjs en la revisión mensual
// (seo/revision-mensual.md). Sin red ni BD: recibe el texto del informe.

import { claveDeBusqueda, respondeABusqueda } from "./busquedasObjetivo.js";
import { reservedQueriesIn } from "./clusters.js";
import { headTermsIn } from "./headTerms.js";

/** El "CSV para Excel" de Google Ads viene en UTF-16; el normal, en UTF-8. */
export function decodificarInforme(buffer) {
  const utf16 = buffer[0] === 0xff && buffer[1] === 0xfe;
  return buffer.toString(utf16 ? "utf16le" : "utf8").replace(/^\uFEFF/, "");
}

/** Campos de una línea, respetando las comillas. */
function campos(linea, separador) {
  const salida = [];
  let actual = "";
  let entreComillas = false;
  for (let i = 0; i < linea.length; i += 1) {
    const c = linea[i];
    if (c === '"') {
      if (entreComillas && linea[i + 1] === '"') {
        actual += '"';
        i += 1;
      } else entreComillas = !entreComillas;
    } else if (c === separador && !entreComillas) {
      salida.push(actual.trim());
      actual = "";
    } else actual += c;
  }
  return [...salida, actual.trim()];
}

/** "1.234" y "1,234" son miles; "12,50" y "0.50", decimales. */
function numero(texto) {
  const t = String(texto ?? "").replace(/[^\d.,]/g, "");
  if (!t) return 0;
  if (/^\d{1,3}([.,]\d{3})+$/.test(t)) return Number(t.replace(/[.,]/g, ""));
  const decimal = Math.max(t.lastIndexOf(","), t.lastIndexOf("."));
  if (decimal === -1) return Number(t);
  return Number(`${t.slice(0, decimal).replace(/[.,]/g, "")}.${t.slice(decimal + 1)}`);
}

const COLUMNAS = {
  termino: /^(término de búsqueda|search term)$/i,
  clics: /^(clics|clicks)$/i,
  impresiones: /^(impr\.?|impresiones|impressions)$/i,
  conversiones: /^(conversiones|conversions)$/i,
};

/** Filas { termino, clics, impresiones, conversiones } del informe exportado. */
export function leerInformeAds(texto) {
  const lineas = texto.split(/\r?\n/).filter((l) => l.trim());
  for (const [i, linea] of lineas.entries()) {
    for (const separador of ["\t", ";", ","]) {
      const cabecera = campos(linea, separador);
      const indice = Object.fromEntries(
        Object.entries(COLUMNAS).map(([k, re]) => [k, cabecera.findIndex((c) => re.test(c))]),
      );
      if (indice.termino === -1 || indice.clics === -1) continue;
      return lineas
        .slice(i + 1)
        .map((l) => campos(l, separador))
        .filter((f) => f[indice.termino] && !/^total\b/i.test(f[0]) && !/^total\b/i.test(f[indice.termino]))
        .map((f) => ({
          termino: f[indice.termino].toLowerCase(),
          clics: numero(f[indice.clics]),
          impresiones: numero(f[indice.impresiones]),
          conversiones: numero(f[indice.conversiones]),
        }));
    }
  }
  throw new Error('El fichero no parece el informe "Términos de búsqueda" de Google Ads: faltan las columnas "Término de búsqueda" y "Clics".');
}

const MARCA = /\broom\s*714\b/i;
const SIN_COMPRA =
  /\b(gratis|gratuit[oa]s?|cursos?|máster|master|empleo|trabajo de|sueldo|salario|oposiciones|tutorial|descargar|pdf|plantillas?|definición|significado|login|iniciar sesión)\b/i;
const PRIORIDAD_BAJA = /\b(observabilidad|observability)\b/i;

/** Página de venta que mejor encaja con un término. Es una sugerencia. */
function paginaSugerida(termino) {
  if (/\b(erp|crm|sage|sap|odoo|holded|navision|excel|programas? de gestión|gestión comercial)\b/i.test(termino)) return "erpCrm";
  if (/(automati|\bia\b|agentes?\b|inteligencia artificial|digitaliza|factura|albar)/i.test(termino)) return "automatizacionIa";
  return "softwareAMedida";
}

function motivoDeDescarte(termino, publicados, cola) {
  if (MARCA.test(termino)) return "marca";
  if (SIN_COMPRA.test(termino)) return "sin intención de compra";
  if (PRIORIDAD_BAJA.test(termino)) return "prioridad baja";
  const dePagina = headTermsIn(termino)[0]?.es ?? reservedQueriesIn(termino, "es")[0];
  if (dePagina) return `es de una página de venta ("${dePagina}"), no del blog`;
  if (cola.some((b) => respondeABusqueda(b, termino) || respondeABusqueda(termino, b))) return "ya está en la cola";
  const textos = publicados.flatMap((p) => [p.title_es, p.metaTitle_es, p.slug_es?.replace(/-/g, " ")]).filter(Boolean);
  if (textos.some((t) => respondeABusqueda(termino, t))) return "ya lo cubre un post";
  return null;
}

/**
 * Separa los términos en propuestas para la cola de compra y descartados con
 * su motivo. Los equivalentes (mismas palabras en otro orden o número) se
 * suman. Orden: conversiones, clics, impresiones.
 */
export function proponerTemas(filas, { publicados = [], cola = [] } = {}) {
  const grupos = new Map();
  for (const f of filas) {
    const clave = claveDeBusqueda(f.termino) || f.termino;
    const previo = grupos.get(clave);
    if (!previo) grupos.set(clave, { ...f });
    else for (const k of ["clics", "impresiones", "conversiones"]) previo[k] += f[k];
  }
  const propuestas = [];
  const descartadas = [];
  for (const g of grupos.values()) {
    const motivo = motivoDeDescarte(g.termino, publicados, cola);
    if (motivo) descartadas.push({ ...g, motivo });
    else propuestas.push({ ...g, pagina: paginaSugerida(g.termino) });
  }
  const orden = (a, b) => b.conversiones - a.conversiones || b.clics - a.clics || b.impresiones - a.impresiones;
  return { propuestas: propuestas.sort(orden), descartadas: descartadas.sort(orden) };
}
