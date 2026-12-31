import { describe, expect, it } from "vitest";
import { BUSQUEDAS_DE_COMPRA, CLUSTER_DE_COMPRA, FALLBACK_VENTA_SENTENCE, paginaDeVenta } from "./compra";
import { BUSQUEDAS_OBJETIVO } from "./busquedasObjetivo";
import { reservedQueriesIn } from "./clusters";
import { headTermsIn, problemasHeadTerms, terminosPermitidos } from "./headTerms";
import { SOLO_ES, path } from "../routes.mjs";

const busquedas = BUSQUEDAS_DE_COMPRA.map((b) => b.busqueda);

describe("BUSQUEDAS_DE_COMPRA (la cola real)", () => {
  it("no repite búsquedas, tampoco con las listas por cluster", () => {
    const todas = [...busquedas, ...Object.values(BUSQUEDAS_OBJETIVO).flat()];
    expect(new Set(todas).size).toBe(todas.length);
  });

  it("los ocho temas de José, en su orden", () => {
    expect(busquedas).toEqual([
      "Cuánto cuesta un software a medida",
      "Cuánto tarda en desarrollarse un software a medida",
      "ERP a medida: cuándo dejar el ERP estándar",
      "CRM a medida: señales de que tu CRM se ha quedado corto",
      "Qué procesos automatizar primero con IA",
      "Agentes de IA para empresas: usos por departamento",
      "Cuánto cuesta automatizar un proceso con IA",
      "Cómo elegir una empresa de desarrollo de software a medida",
    ]);
  });

  it("los términos principales que llevan son de la página a la que enlazan, y ninguna es reservada", () => {
    for (const { busqueda, pagina } of BUSQUEDAS_DE_COMPRA) {
      for (const t of headTermsIn(busqueda)) expect(t.owner.es, busqueda).toBe(path(pagina, "es"));
      expect(reservedQueriesIn(busqueda, "es")).toEqual([]);
    }
  });

  it("cada una apunta a una página de venta y las tres tienen alguna", () => {
    expect(new Set(BUSQUEDAS_DE_COMPRA.map((b) => b.pagina))).toEqual(new Set(Object.keys(SOLO_ES)));
  });

  it("la observabilidad de agentes no entra (prioridad baja)", () => {
    expect(busquedas.filter((b) => /observabilidad/i.test(b))).toEqual([]);
  });

  it("todas son del cluster de desarrollo", () => {
    expect(CLUSTER_DE_COMPRA).toBe("C3");
  });
});

describe("terminosPermitidos", () => {
  const cuerpo = `<p>${"Un software a medida. ".repeat(5)}</p>`;
  const data = { title_es: "Cuánto cuesta un software a medida", slug_es: "cuanto-cuesta-un-software-a-medida", content_es: cuerpo };

  it("un tema de la cola puede usar los de su página; cualquier otro post, no", () => {
    expect(problemasHeadTerms(data, { permitidos: terminosPermitidos("Cuánto cuesta un software a medida") })).toEqual([]);
    expect(problemasHeadTerms(data, { permitidos: terminosPermitidos("deuda técnica en productos digitales") })).toHaveLength(3);
  });

  it("los de otra página siguen prohibidos", () => {
    const permitidos = terminosPermitidos("Cuánto cuesta un software a medida");
    expect(problemasHeadTerms({ title_es: "ERP a medida: cuánto cuesta" }, { permitidos })).toHaveLength(1);
  });
});

describe("paginaDeVenta", () => {
  it("da la clave y la URL de la página de venta de una búsqueda de la cola", () => {
    expect(paginaDeVenta("ERP a medida: cuándo dejar el ERP estándar")).toEqual({
      clave: "erpCrm",
      href: "/es/producto-para-tu-equipo/erp-crm-a-medida",
    });
  });

  it("null con cualquier otra búsqueda o sin ella", () => {
    expect(paginaDeVenta("deuda técnica en productos digitales")).toBeNull();
    expect(paginaDeVenta(undefined)).toBeNull();
  });

  it("la frase de respaldo existe para cada página y no gasta menciones de términos principales", () => {
    for (const clave of Object.keys(SOLO_ES)) {
      expect(FALLBACK_VENTA_SENTENCE[clave]).toMatch(/\[\[.+\]\]/);
      expect(headTermsIn(FALLBACK_VENTA_SENTENCE[clave])).toEqual([]);
    }
  });
});
