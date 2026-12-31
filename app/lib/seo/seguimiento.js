// Seguimiento mensual de las búsquedas de compra en Search Console: solo
// páginas en español que no son del blog. Lo usa
// scripts/seo-seguimiento-compra.mjs (seo/revision-mensual.md).

import { palabrasClave, respondeABusqueda } from "./busquedasObjetivo.js";
import { path } from "../routes.mjs";

const de = (clave, ...busquedas) =>
  busquedas.map((b) => {
    const [busqueda, ...variantes] = [b].flat();
    return { busqueda, variantes, pagina: path(clave, "es") };
  });

/**
 * Las búsquedas que se miden, con la página que debería salir. Máximo 15: si
 * entra una, sale otra, para que los meses se puedan comparar.
 */
export const BUSQUEDAS_SEGUIMIENTO = [
  ...de(
    "softwareAMedida",
    "software a medida",
    "desarrollo de software a medida",
    "software a medida para empresas",
    "empresa de desarrollo de software",
    ["cuánto cuesta un software a medida", "precio software a medida", "presupuesto software a medida"],
  ),
  ...de("erpCrm", "ERP a medida", "CRM a medida", ["programa de gestión a medida", "software de gestión a medida"]),
  ...de(
    "automatizacionIa",
    "automatización de procesos",
    "automatización de procesos con IA",
    "agentes de IA para empresas",
    "digitalización de procesos",
  ),
  ...de("productoEquipo", ["modernizar back office", "programa back office", "software back office", "herramientas back office"]),
  ...de("home", "empresa de producto digital"),
  ...de("comoTrabajamos", "estudio de producto digital"),
];

// De más a menos palabras: "desarrollo de software a medida" se prueba antes
// que "software a medida", que va dentro.
const POR_CONCRECION = BUSQUEDAS_SEGUIMIENTO.flatMap((b) =>
  [b.busqueda, ...b.variantes].map((texto) => ({ texto, busqueda: b.busqueda, n: palabrasClave(texto).length })),
).sort((a, b) => b.n - a.n);

/** La búsqueda del seguimiento en la que cuenta una consulta real, o null. */
export function asignarBusqueda(consultaReal) {
  return POR_CONCRECION.find((b) => respondeABusqueda(b.texto, consultaReal))?.busqueda ?? null;
}

const EN_ESPANOL = "^https://www\\.room714\\.com/es(/|$)";

export function esPaginaSeguida(url) {
  return new RegExp(EN_ESPANOL).test(url) && !url.includes("/es/blog");
}

/** Primer y último día de un mes "AAAA-MM". */
export function rangoDelMes(mes) {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(mes)) throw new Error(`Mes no válido: "${mes}". Formato: AAAA-MM`);
  const [y, m] = mes.split("-").map(Number);
  return { startDate: `${mes}-01`, endDate: new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10) };
}

export function mesAnterior(mes) {
  const [y, m] = mes.split("-").map(Number);
  return new Date(Date.UTC(y, m - 2, 1)).toISOString().slice(0, 7);
}

/** Cuerpo de searchAnalytics/query para un mes. */
export function consulta(mes) {
  return {
    ...rangoDelMes(mes),
    dimensions: ["query", "page"],
    rowLimit: 25000,
    dimensionFilterGroups: [
      {
        filters: [
          { dimension: "page", operator: "includingRegex", expression: EN_ESPANOL },
          { dimension: "page", operator: "notContains", expression: "/es/blog" },
        ],
      },
    ],
  };
}

/** Una fila por búsqueda del seguimiento, también las que no aparecieron. */
export function resumir(filas) {
  const acumulado = new Map(BUSQUEDAS_SEGUIMIENTO.map((b) => [b.busqueda, { ap: 0, clics: 0, pos: 0, paginas: new Map() }]));
  for (const { keys, impressions, clicks, position } of filas) {
    const [consultaReal, url] = keys;
    if (!esPaginaSeguida(url)) continue;
    const a = acumulado.get(asignarBusqueda(consultaReal));
    if (!a) continue;
    a.ap += impressions;
    a.clics += clicks;
    a.pos += position * impressions;
    const ruta = new URL(url).pathname;
    a.paginas.set(ruta, (a.paginas.get(ruta) ?? 0) + impressions);
  }
  return BUSQUEDAS_SEGUIMIENTO.map(({ busqueda, pagina }) => {
    const { ap, clics, pos, paginas } = acumulado.get(busqueda);
    const paginaQueSale = [...paginas].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
    return {
      busqueda,
      pagina,
      apariciones: ap,
      clics,
      posicion: ap ? pos / ap : null,
      paginaQueSale,
      otraPagina: Boolean(paginaQueSale && paginaQueSale !== pagina),
    };
  });
}
