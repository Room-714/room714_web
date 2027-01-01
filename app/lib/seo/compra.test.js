import { describe, expect, it } from "vitest";
import { BUSQUEDAS_DE_COMPRA, CLUSTER_DE_COMPRA, FALLBACK_VENTA_SENTENCE, paginaDeVenta } from "./compra";
import { BUSQUEDAS_OBJETIVO } from "./busquedasObjetivo";
import { reservedQueriesIn } from "./clusters";
import { headTermsIn } from "./headTerms";
import { SOLO_ES } from "../routes.mjs";

const busquedas = BUSQUEDAS_DE_COMPRA.map((b) => b.busqueda);

describe("BUSQUEDAS_DE_COMPRA (la cola real)", () => {
  it("no repite búsquedas, tampoco con las listas por cluster", () => {
    const todas = [...busquedas, ...Object.values(BUSQUEDAS_OBJETIVO).flat()];
    expect(new Set(todas).size).toBe(todas.length);
  });

  it("ninguna es de una página: ni término principal ni reservada", () => {
    expect(busquedas.filter((b) => headTermsIn(b).length || reservedQueriesIn(b, "es").length)).toEqual([]);
  });

  it("cada una apunta a una página de venta, y las tres primeras cubren las tres", () => {
    for (const { pagina } of BUSQUEDAS_DE_COMPRA) expect(Object.keys(SOLO_ES)).toContain(pagina);
    expect(new Set(BUSQUEDAS_DE_COMPRA.slice(0, 3).map((b) => b.pagina)).size).toBe(3);
  });

  it("la observabilidad de agentes no entra (prioridad baja)", () => {
    expect(busquedas.filter((b) => /observabilidad/i.test(b))).toEqual([]);
  });

  it("todas son del cluster de desarrollo", () => {
    expect(CLUSTER_DE_COMPRA).toBe("C3");
  });
});

describe("paginaDeVenta", () => {
  it("da la clave y la URL de la página de venta de una búsqueda de la cola", () => {
    expect(paginaDeVenta("cuándo cambiar de ERP")).toEqual({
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
