import { describe, expect, it } from "vitest";
import { BUSQUEDAS_SEGUIMIENTO, asignarBusqueda, consulta, esPaginaSeguida, mesAnterior, rangoDelMes, resumir } from "./seguimiento";

describe("BUSQUEDAS_SEGUIMIENTO", () => {
  it("son entre 10 y 15, sin repetir y sin la marca", () => {
    const nombres = BUSQUEDAS_SEGUIMIENTO.map((b) => b.busqueda);
    expect(nombres.length).toBeGreaterThanOrEqual(10);
    expect(nombres.length).toBeLessThanOrEqual(15);
    expect(new Set(nombres).size).toBe(nombres.length);
    expect(nombres.join()).not.toMatch(/room/i);
  });

  it("cada una tiene una página en español que no es del blog", () => {
    for (const b of BUSQUEDAS_SEGUIMIENTO) expect(esPaginaSeguida(`https://www.room714.com${b.pagina}`), b.busqueda).toBe(true);
  });
});

describe("esPaginaSeguida", () => {
  it.each([
    ["https://www.room714.com/es", true],
    ["https://www.room714.com/es/software-a-medida", true],
    ["https://www.room714.com/es/blog", false],
    ["https://www.room714.com/es/blog/deuda-tecnica", false],
    ["https://www.room714.com/en", false],
    ["https://www.room714.com/estudio", false],
  ])("%s → %s", (url, esperado) => expect(esPaginaSeguida(url)).toBe(esperado));
});

describe("asignarBusqueda", () => {
  it("cada consulta cuenta una sola vez, en la búsqueda más concreta", () => {
    expect(asignarBusqueda("desarrollo de software a medida madrid")).toBe("desarrollo de software a medida");
    expect(asignarBusqueda("software a medida barcelona")).toBe("software a medida");
    expect(asignarBusqueda("precio software a medida")).toBe("cuánto cuesta un software a medida");
    expect(asignarBusqueda("automatizacion de procesos con ia")).toBe("automatización de procesos con IA");
    expect(asignarBusqueda("modernizar el back office de una empresa")).toBe("modernizar back office");
    expect(asignarBusqueda("room 714")).toBeNull();
  });
});

describe("resumir", () => {
  it("suma apariciones y clics, pondera la posición y dice qué página sale", () => {
    const r = resumir([
      { keys: ["erp a medida", "https://www.room714.com/es/producto-para-tu-equipo/erp-crm-a-medida"], impressions: 30, clicks: 1, position: 10 },
      { keys: ["erp a medida precio", "https://www.room714.com/es/software-a-medida"], impressions: 10, clicks: 0, position: 30 },
      { keys: ["erp a medida", "https://www.room714.com/es/blog/x"], impressions: 99, clicks: 9, position: 1 },
    ]);
    expect(r).toHaveLength(BUSQUEDAS_SEGUIMIENTO.length);
    expect(r.find((f) => f.busqueda === "ERP a medida")).toMatchObject({
      apariciones: 40,
      clics: 1,
      posicion: 15,
      paginaQueSale: "/es/producto-para-tu-equipo/erp-crm-a-medida",
      otraPagina: false,
    });
    expect(r.find((f) => f.busqueda === "CRM a medida")).toMatchObject({ apariciones: 0, clics: 0, posicion: null, paginaQueSale: null });
  });
});

describe("meses y consulta", () => {
  it("rango del mes y mes anterior, también en enero", () => {
    expect(rangoDelMes("2027-02")).toEqual({ startDate: "2027-02-01", endDate: "2027-02-28" });
    expect(mesAnterior("2027-01")).toBe("2026-12");
    expect(() => rangoDelMes("2027-13")).toThrow();
  });

  it("pide a Search Console solo páginas en español fuera del blog", () => {
    const { dimensionFilterGroups, dimensions } = consulta("2027-01");
    expect(dimensions).toEqual(["query", "page"]);
    const [incluye, excluye] = dimensionFilterGroups[0].filters;
    expect("https://www.room714.com/es/como-trabajamos").toMatch(new RegExp(incluye.expression));
    expect("https://www.room714.com/en").not.toMatch(new RegExp(incluye.expression));
    expect(excluye).toEqual({ dimension: "page", operator: "notContains", expression: "/es/blog" });
  });
});
