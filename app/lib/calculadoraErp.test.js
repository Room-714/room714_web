import { describe, expect, it } from "vitest";
import {
  CALCULADORA,
  calcular,
  formatearEuros,
  formatearNumero,
  normalizarCalculadora,
  personasValidas,
  supuestosPorDefecto,
} from "./calculadoraErp";
import { ERP_CRM } from "@/app/data/erpCrmAMedida";

const redondeado = (r) => ({
  licencias: Math.round(r.licencias),
  personalizaciones: Math.round(r.personalizaciones),
  manual: Math.round(r.manual),
  total: Math.round(r.total),
  ahorro: Math.round(r.ahorro),
});

describe("calcular: casos del encargo", () => {
  it("30 personas, ERP + CRM, bastante trabajo manual", () => {
    const r = calcular({ personas: 30, herramientas: "ambos", manual: "bastante" });
    expect(redondeado(r)).toEqual({
      licencias: 146958,
      personalizaciones: 29392,
      manual: 96818,
      total: 273167,
      ahorro: 218533,
    });
  });

  it("15 personas, solo ERP, poco trabajo manual", () => {
    const r = calcular({ personas: 15, herramientas: "erp", manual: "poco" });
    expect(redondeado(r)).toEqual({
      licencias: 56522,
      personalizaciones: 11304,
      manual: 16136,
      total: 83963,
      ahorro: 67170,
    });
  });

  it("los dos casos, formateados como se muestran", () => {
    const a = calcular({ personas: 30, herramientas: "ambos", manual: "bastante" });
    expect(formatearEuros(a.total)).toBe("273.167 €");
    expect(formatearEuros(a.ahorro)).toBe("218.533 €");
    const b = calcular({ personas: 15, herramientas: "erp", manual: "poco" });
    expect(formatearEuros(b.total)).toBe("83.963 €");
    expect(formatearEuros(b.ahorro)).toBe("67.170 €");
  });
});

describe("calcular", () => {
  it("el equivalente mensual es el total entre los meses del horizonte", () => {
    const r = calcular({ personas: 30, herramientas: "ambos", manual: "bastante" });
    expect(r.mensual).toBeCloseTo(r.total / 36, 6);
  });

  it("solo CRM no cuenta licencias de ERP", () => {
    const soloCrm = calcular({ personas: 10, herramientas: "crm", manual: "poco" });
    let esperado = 0;
    for (let y = 0; y < 3; y++) {
      esperado += 10 * 1.1 ** y * (0.3 * 90 + 20) * 12 * 1.05 ** y;
    }
    expect(soloCrm.licencias).toBeCloseTo(esperado, 6);
  });

  it("usa los supuestos que se le pasan", () => {
    const base = calcular({ personas: 30, herramientas: "ambos", manual: "bastante" });
    const sinPartner = calcular(
      { personas: 30, herramientas: "ambos", manual: "bastante" },
      { ...supuestosPorDefecto(), partner: 0 },
    );
    expect(sinPartner.personalizaciones).toBe(0);
    expect(sinPartner.total).toBeCloseTo(base.total - base.personalizaciones, 6);
  });

  it("el ahorro es hasta el 80 % del total", () => {
    const r = calcular({ personas: 50, herramientas: "ambos", manual: "mucho" });
    expect(r.ahorro).toBeCloseTo(r.total * 0.8, 6);
    expect(CALCULADORA.ahorroMaximo).toBe(0.8);
  });
});

describe("supuestos", () => {
  it("viven en un único objeto, con explicación y los valores del encargo", () => {
    const s = supuestosPorDefecto();
    expect(s).toEqual({
      erpPrecio: 70,
      erpUsuarios: 100,
      crmPrecio: 90,
      crmUsuarios: 30,
      otrosPrecio: 20,
      partner: 20,
      horasPoco: 0.25,
      horasBastante: 0.75,
      horasMucho: 1.5,
      costeHora: 25,
      crecimiento: 10,
      subidaPrecios: 5,
      anios: 3,
    });
    for (const def of Object.values(CALCULADORA.supuestos)) {
      expect(def.etiqueta).toBeTruthy();
      expect(def.explicacion).toBeTruthy();
    }
  });
});

describe("personasValidas", () => {
  it("exige un entero de al menos 5", () => {
    expect(personasValidas(5)).toBe(true);
    expect(personasValidas("30")).toBe(true);
    expect(personasValidas(4)).toBe(false);
    expect(personasValidas("")).toBe(false);
    expect(personasValidas("abc")).toBe(false);
    expect(personasValidas(12.5)).toBe(false);
  });
});

describe("formato es-ES", () => {
  it("separa los miles con punto también en números de cuatro cifras", () => {
    expect(formatearNumero(1234)).toBe("1.234");
    expect(formatearNumero(1234567.6)).toBe("1.234.568");
    expect(formatearNumero(999)).toBe("999");
    expect(formatearNumero(0)).toBe("0");
  });
});

describe("normalizarCalculadora (lo que llega al servidor)", () => {
  it("recalcula el resultado en lugar de fiarse del cliente", () => {
    const n = normalizarCalculadora({
      entrada: { personas: 30, herramientas: "ambos", manual: "bastante" },
      supuestos: supuestosPorDefecto(),
      resultado: { total: 1 },
    });
    expect(n.resultado).toEqual({
      licencias: 146958,
      personalizaciones: 29392,
      manual: 96818,
      total: 273167,
      mensual: 7588,
      ahorro: 218533,
      anios: 3,
    });
  });

  it("descarta entradas inválidas y acota los supuestos", () => {
    expect(normalizarCalculadora(null)).toBeNull();
    expect(normalizarCalculadora({ entrada: { personas: 2 } })).toBeNull();
    expect(
      normalizarCalculadora({ entrada: { personas: 30, herramientas: "x", manual: "poco" } }),
    ).toBeNull();
    const n = normalizarCalculadora({
      entrada: { personas: 30, herramientas: "erp", manual: "poco" },
      supuestos: { erpPrecio: -10, anios: 99, inventado: 1 },
    });
    expect(n.supuestos.erpPrecio).toBe(CALCULADORA.supuestos.erpPrecio.min);
    expect(n.supuestos.anios).toBe(CALCULADORA.supuestos.anios.max);
    expect(n.supuestos).not.toHaveProperty("inventado");
  });
});

describe("textos de la landing", () => {
  it("title ≤ 60 y description ≤ 155", () => {
    expect(ERP_CRM.seo.title).toBe("ERP y CRM a medida con agentes de IA | Room 714");
    expect(ERP_CRM.seo.title.length).toBeLessThanOrEqual(60);
    expect(ERP_CRM.seo.description.length).toBeLessThanOrEqual(155);
  });

  it("el 80 % siempre lleva «hasta» y la nota de cálculo orientativo existe", () => {
    const todo = JSON.stringify(ERP_CRM);
    for (const m of todo.matchAll(/80\s?%/g)) {
      expect(todo.slice(Math.max(0, m.index - 12), m.index)).toMatch(/hasta un $/);
    }
    expect(ERP_CRM.calculadora.nota).toBe(
      "Cálculo orientativo con precios de lista públicos y supuestos medios. El ahorro real depende de tus procesos y se concreta cuando conocemos tu caso.",
    );
    // Fuera de la calculadora no se promete ningún porcentaje.
    expect(ERP_CRM.seo.description).not.toMatch(/%/);
  });
});
