// Términos principales (head terms) y su página dueña.
//
// Son las búsquedas genéricas por las que compiten las páginas comerciales.
// Ningún post nuevo puede perseguirlas: ni como búsqueda objetivo, ni en el
// slug, el título (que es el H1) o el metaTitle. En el cuerpo se pueden
// mencionar poco, y la primera mención enlaza a su dueña. Así el post apoya a
// la página en vez de quitarle el puesto en Google.
//
// Asignación aprobada el 2026-12-11 (seo/posicionamiento.md v1.2). Desde el
// 2026-12-22 (v1.3) hay también términos solo en castellano, cuya dueña es
// una página de SOLO_ES: llevan `en: null` y `owner.en: null`, y en inglés
// no cuentan.

import { aboutHref, pillarHref } from "./clusters.js";
import { path } from "../routes.mjs";
import { paginaDeVenta } from "./compra.js";

export const HEAD_TERMS = [
  {
    es: "empresa de producto digital",
    en: "digital product company",
    owner: { es: path("home", "es"), en: path("home", "en") },
  },
  {
    es: "diseño y desarrollo de producto digital",
    en: "digital product design and development",
    owner: { es: aboutHref("es"), en: aboutHref("en") },
  },
  {
    es: "desarrollo de producto digital",
    en: "digital product development",
    // El post de fases (post principal de C3).
    owner: { es: pillarHref("C3", "es"), en: pillarHref("C3", "en") },
  },

  // Solo en castellano (v1.3, 2026-12-22).
  ...soloEs("softwareAMedida", [
    "software a medida",
    "desarrollo de software a medida",
    "software a medida para empresas",
    "empresa de desarrollo de software",
  ]),
  // Incluye los dos de la landing «IA en tu empresa», retirada el 2026-12-22.
  ...soloEs("automatizacionIa", [
    "automatización de procesos con IA",
    "agentes de IA para empresas",
    "inteligencia artificial para empresas",
    "digitalización de procesos",
    "IA para empresas",
    "implementar IA en la empresa",
  ]),
  ...soloEs("erpCrm", ["ERP a medida", "CRM a medida"]),
];

/** Términos sin versión inglesa, con su dueña en SOLO_ES (routes.mjs). */
function soloEs(clave, terminos) {
  return terminos.map((es) => ({ es, en: null, owner: { es: path(clave, "es"), en: null } }));
}

/** Los términos que existen en un idioma (los de solo castellano no cuentan en inglés). */
export const headTermsDe = (lang) => HEAD_TERMS.filter((t) => t[lang] && t.owner[lang]);

/** Menciones de cada término que el prompt permite en el cuerpo, por idioma. */
export const MAX_MENCIONES_PROMPT = 2;
/** Por encima de esto, la validación post-generación lo marca. */
export const MAX_MENCIONES_CUERPO = 3;

// Artículos y posesivos que no cambian la búsqueda: "desarrollo de un producto
// digital" compite igual que "desarrollo de producto digital".
const RELLENO = new Set(
  "un una unos unas el la los las lo tu tus su sus nuestro nuestra nuestros nuestras vuestro vuestra the a an your our their".split(" "),
);
const SINGULAR = {
  productos: "producto",
  digitales: "digital",
  empresas: "empresa",
  products: "product",
  companies: "company",
};

/**
 * Texto preparado para buscar términos: sin etiquetas HTML ni acentos, en
 * minúsculas, guiones de slug como espacios, sin artículos y en singular.
 * Con un espacio a cada lado para comparar palabras enteras.
 */
export function normalizarParaTerminos(texto) {
  const palabras = String(texto ?? "")
    .replace(/<[^>]+>/g, " ")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .split(" ")
    .filter((w) => w && !RELLENO.has(w))
    .map((w) => SINGULAR[w] ?? w);
  return ` ${palabras.join(" ")} `;
}

// Los términos de cada idioma, del más largo al más corto: "diseño y
// desarrollo de producto digital" se consume antes que "desarrollo de
// producto digital", que va dentro.
const terminosDe = (lang) =>
  headTermsDe(lang).map((t) => ({ term: t, frase: normalizarParaTerminos(t[lang]) })).sort((a, b) => b.frase.length - a.frase.length);

/**
 * Cuántas veces aparece cada término en un texto, en un idioma. Una mención
 * del término largo no cuenta también como del corto. Devuelve un Map
 * término (en castellano) → veces, solo con los que aparecen.
 */
export function contarMenciones(texto, lang) {
  let t = normalizarParaTerminos(texto);
  const veces = new Map();
  for (const { term, frase } of terminosDe(lang)) {
    // Palabras enteras sin consumir los espacios: dos menciones seguidas
    // comparten el que las separa.
    const re = new RegExp(`(?<= )${frase.trim()}(?= )`, "g");
    const n = (t.match(re) || []).length;
    if (n > 0) {
      veces.set(term.es, n);
      t = t.replace(re, "|");
    }
  }
  return veces;
}

/**
 * Los términos principales que contiene un texto, en castellano o en inglés
 * (una búsqueda, un tema o un título). Sirve para rechazar búsquedas y temas
 * antes de generar.
 */
export function headTermsIn(texto) {
  const encontrados = new Set();
  for (const lang of ["es", "en"]) for (const es of contarMenciones(texto, lang).keys()) encontrados.add(es);
  return HEAD_TERMS.filter((t) => encontrados.has(t.es));
}

/**
 * Los términos (en castellano) que un tema de la cola de compra puede usar en
 * slug, título, metaTitle y cuerpo: los de su página de venta, a la que el post
 * enlaza. Vacío con cualquier otra búsqueda.
 */
export function terminosPermitidos(targetQuery) {
  const venta = paginaDeVenta(targetQuery);
  return new Set(venta ? HEAD_TERMS.filter((t) => t.owner.es === venta.href).map((t) => t.es) : []);
}

// Los términos cuya dueña es el propio post: el post de fases puede llevar
// "desarrollo de producto digital" en el título porque es su dueño.
function propios(lang, slugsPropios = {}) {
  const slug = slugsPropios[lang];
  if (!slug) return new Set();
  return new Set(headTermsDe(lang).filter((t) => t.owner[lang] === `/${lang}/blog/${slug}`).map((t) => t.es));
}

/**
 * Validación post-generación (y aviso del admin): qué incumple un borrador.
 * - slug, título (H1), metaTitle o búsqueda objetivo con un término principal;
 * - un término repetido en el cuerpo más de MAX_MENCIONES_CUERPO veces.
 * Cada problema: { lang, campo, termino, veces?, detalle }. Vacío si cumple.
 * `slugsPropios`: los slugs actuales del post, si ya existe.
 * `permitidos`: los de terminosPermitidos, si el tema es de la cola de compra.
 */
export function problemasHeadTerms(data, { slugsPropios, permitidos = [] } = {}) {
  const problemas = [];
  for (const lang of ["es", "en"]) {
    const exentos = new Set([...propios(lang, slugsPropios), ...permitidos]);
    for (const campo of [`slug_${lang}`, `title_${lang}`, `meta_title_${lang}`, `target_query_${lang}`]) {
      if (!data[campo]) continue;
      for (const es of contarMenciones(data[campo], lang).keys()) {
        if (exentos.has(es)) continue;
        problemas.push({ lang, campo, termino: terminoEn(es, lang), detalle: `${campo} contiene "${terminoEn(es, lang)}"` });
      }
    }
    const campoCuerpo = `content_${lang}`;
    for (const [es, veces] of contarMenciones(data[campoCuerpo], lang)) {
      if (veces > MAX_MENCIONES_CUERPO && !exentos.has(es)) {
        problemas.push({
          lang,
          campo: campoCuerpo,
          termino: terminoEn(es, lang),
          veces,
          detalle: `el cuerpo repite "${terminoEn(es, lang)}" ${veces} veces (máximo ${MAX_MENCIONES_CUERPO})`,
        });
      }
    }
  }
  return problemas;
}

const terminoEn = (es, lang) => HEAD_TERMS.find((t) => t.es === es)?.[lang] ?? es;

/** Lo mismo, a partir de las traducciones tal y como están en la BD (panel). */
export function problemasDeTraducciones(traducciones = []) {
  const data = {};
  const slugsPropios = {};
  for (const t of traducciones) {
    data[`slug_${t.lang}`] = t.slug;
    data[`title_${t.lang}`] = t.title;
    data[`meta_title_${t.lang}`] = t.metaTitle;
    data[`content_${t.lang}`] = t.content;
    slugsPropios[t.lang] = t.slug;
  }
  return problemasHeadTerms(data, { slugsPropios });
}

/** Una línea por problema, para avisos del correo, el panel y el reintento. */
export function describirProblemas(problemas) {
  return problemas.map((p) => `${p.lang.toUpperCase()}: ${p.detalle}`);
}
