// Cola de compra: lo que busca en España quien está a punto de contratar
// (cuánto cuesta, cuándo cambiar de ERP, qué automatizar primero). Desde
// enero de 2027 va por delante de la rotación de clusters de busquedasObjetivo.js:
// mientras quede alguna sin cubrir, el post del lunes o del jueves sale de aquí.
// Los temas se deciden en español: el post en inglés es su equivalente.
//
// Cada búsqueda lleva la página de venta (SOLO_ES, routes.mjs) a la que el post
// enlaza en castellano, además de los enlaces de siempre. En inglés no existe
// esa página y el post solo lleva los de siempre.
//
// Los ocho de enero de 2027 los fijó José uno a uno. Llevan términos principales
// de su página de venta (headTerms.js), y para ellos, y solo para ellos, el
// generador los admite en slug, título y metaTitle (terminosPermitidos).
// `convive`: artículos ya publicados sobre algo cercano que no impiden escribir
// este; el planificador los recibe para buscar otro ángulo.
//
// Se repone cada mes con los términos reales de Google Ads: los pasos están en
// seo/revision-mensual.md.

import { path } from "../routes.mjs";

/** Las tres páginas de venta son de desarrollo: un solo cluster para la cola. */
export const CLUSTER_DE_COMPRA = "C3";

/** En orden de prioridad. */
export const BUSQUEDAS_DE_COMPRA = [
  {
    busqueda: "Cuánto cuesta un software a medida",
    pagina: "softwareAMedida",
    convive: ["cuanto-cuesta-desarrollar-un-producto-digital"],
  },
  {
    busqueda: "Cuánto tarda en desarrollarse un software a medida",
    pagina: "softwareAMedida",
    convive: ["fases-del-desarrollo-de-un-producto-digital"],
  },
  { busqueda: "ERP a medida: cuándo dejar el ERP estándar", pagina: "erpCrm" },
  { busqueda: "CRM a medida: señales de que tu CRM se ha quedado corto", pagina: "erpCrm" },
  { busqueda: "Qué procesos automatizar primero con IA", pagina: "automatizacionIa" },
  { busqueda: "Agentes de IA para empresas: usos por departamento", pagina: "automatizacionIa" },
  { busqueda: "Cuánto cuesta automatizar un proceso con IA", pagina: "automatizacionIa" },
  {
    busqueda: "Cómo elegir una empresa de desarrollo de software a medida",
    pagina: "softwareAMedida",
    convive: ["como-elegir-un-estudio-de-producto-digital-en-madrid", "que-hace-una-empresa-de-producto-digital-y-cuando-contratarla"],
  },
];

/** La entrada de la cola de una búsqueda, o null si no es de la cola. */
export const temaDeCompra = (targetQuery) => BUSQUEDAS_DE_COMPRA.find((b) => b.busqueda === targetQuery) ?? null;

/** { clave, href } de la página de venta de una búsqueda de la cola, o null. */
export function paginaDeVenta(targetQuery) {
  const pagina = temaDeCompra(targetQuery)?.pagina;
  return pagina ? { clave: pagina, href: path(pagina, "es") } : null;
}

/**
 * Frase de respaldo si el post llega sin el enlace. Sin términos principales:
 * el cuerpo tiene un máximo de menciones y esta no debe gastarlo.
 */
export const FALLBACK_VENTA_SENTENCE = {
  softwareAMedida: "Si estás valorando un proyecto así, mira [[cómo hacemos el software con el que trabaja una empresa]].",
  erpCrm: "Si estás en esa decisión, mira [[cómo hacemos un ERP o un CRM a partir de tus procesos]].",
  automatizacionIa: "Si quieres empezar por un proceso concreto, mira [[qué procesos automatizamos y cómo lo hacemos]].",
};
