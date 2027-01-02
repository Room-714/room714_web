// Cola de compra: lo que busca en España quien está a punto de contratar
// (cuánto cuesta, cuándo cambiar de ERP, qué automatizar primero). Desde
// enero de 2027 va por delante de la rotación de clusters de busquedasObjetivo.js:
// mientras quede alguna sin cubrir, el post del lunes o del miércoles sale de aquí.
//
// Cada búsqueda lleva la página de venta (SOLO_ES, routes.mjs) a la que el post
// enlaza en castellano, además de los enlaces de siempre. En inglés no existe
// esa página y el post solo lleva los de siempre.
//
// Se repone cada mes con los términos reales de Google Ads: los pasos están en
// seo/revision-mensual.md. Las mismas reglas que las demás listas: nada
// reservado a una página ni que contenga un término principal (compra.test.js).

import { path } from "../routes.mjs";

/** Las tres páginas de venta son de desarrollo: un solo cluster para la cola. */
export const CLUSTER_DE_COMPRA = "C3";

/** En orden de prioridad, alternando coste, ERP y automatización. */
export const BUSQUEDAS_DE_COMPRA = [
  { busqueda: "cuánto cuesta crear una app para una empresa", pagina: "softwareAMedida" },
  { busqueda: "cuándo cambiar de ERP", pagina: "erpCrm" },
  { busqueda: "qué procesos automatizar primero en una pyme", pagina: "automatizacionIa" },
  { busqueda: "cuánto cuesta mantener una aplicación al año", pagina: "softwareAMedida" },
  { busqueda: "cuánto cuesta un ERP para una pyme", pagina: "erpCrm" },
  { busqueda: "cuánto cuesta automatizar un proceso en una empresa", pagina: "automatizacionIa" },
  { busqueda: "cómo comparar presupuestos de desarrollo de software", pagina: "softwareAMedida" },
  { busqueda: "de Excel a un programa de gestión: cuándo dar el paso", pagina: "erpCrm" },
  { busqueda: "cómo automatizar facturas y albaranes", pagina: "automatizacionIa" },
];

/** { clave, href } de la página de venta de una búsqueda de la cola, o null. */
export function paginaDeVenta(targetQuery) {
  const pagina = BUSQUEDAS_DE_COMPRA.find((b) => b.busqueda === targetQuery)?.pagina;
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
