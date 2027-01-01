import { describe, expect, it } from "vitest";
import { SOFTWARE_A_MEDIDA } from "./softwareAMedida";
import { AUTOMATIZACION_IA } from "./automatizacionIa";
import { ENLACES_SERVICIOS } from "./enlacesServicios";
import { faqSchema } from "@/app/lib/seo/schema";
import { path } from "@/app/lib/routes.mjs";
import es from "@/app/dictionaries/es.json";

const PAGINAS = {
  softwareAMedida: SOFTWARE_A_MEDIDA,
  automatizacionIa: AUTOMATIZACION_IA,
};

/** Todos los textos de un objeto, en una lista. */
const textos = (o) =>
  typeof o === "string" ? [o] : o && typeof o === "object" ? Object.values(o).flatMap(textos) : [];

/**
 * ¿Lleva una cifra? No lo son «B2B», «B2B2C», la marca «Room 714» ni las
 * opciones de número de empleados del formulario («De 20 a 50»…).
 */
const OPCIONES_EMPLEADOS = new Set(SOFTWARE_A_MEDIDA.formulario.empleados.opciones);
const tieneCifra = (t) =>
  !OPCIONES_EMPLEADOS.has(t) && /\d/.test(t.replace(/\bB2B(2C)?\b/g, "").replace(/Room 714/g, ""));

/** Las partes con enlace de una página: { clave, texto, ancla? }. */
const enlaces = (o) =>
  Array.isArray(o)
    ? o.flatMap((p) => (p && typeof p === "object" && p.clave && p.texto ? [p] : enlaces(p)))
    : o && typeof o === "object"
      ? Object.values(o).flatMap(enlaces)
      : [];

describe("metadatos de las páginas de servicio", () => {
  it("Software a medida: title, description y H1 del encargo", () => {
    const T = SOFTWARE_A_MEDIDA;
    expect(T.seo.title).toBe("Software a medida para empresas, con IA | Room 714");
    expect(T.seo.description).toBe(
      "Diseñamos y desarrollamos software a medida que cubre los procesos de tu empresa con clientes y empleados, con agentes de IA. Sin inversión inicial.",
    );
    expect(T.hero.titular).toBe("Software a medida que se adapta a tu empresa, no al revés");
  });

  it("Automatización con IA: title, description y H1 del encargo", () => {
    const T = AUTOMATIZACION_IA;
    expect(T.seo.title).toBe("Automatización de procesos con IA para empresas | Room 714");
    expect(T.seo.description).toBe(
      "Rediseñamos tus procesos con clientes y empleados y los llevamos a producto digital con agentes de IA que trabajan en producción. Revisión gratuita.",
    );
    expect(T.hero.titular).toBe("Automatiza tus procesos con agentes de IA que funcionan en producción");
  });

  it.each(Object.entries(PAGINAS))("%s: title ≤ 60 y description ≤ 155 caracteres", (_, T) => {
    expect(T.seo.title.length).toBeLessThanOrEqual(60);
    expect(T.seo.title.endsWith(" | Room 714")).toBe(true);
    expect(T.seo.description.length).toBeLessThanOrEqual(155);
  });
});

describe("contenido", () => {
  it.each(Object.entries(PAGINAS))("%s: entre 4 y 6 preguntas frecuentes, y el FAQPage las repite tal cual", (clave, T) => {
    expect(T.faq.items.length).toBeGreaterThanOrEqual(4);
    expect(T.faq.items.length).toBeLessThanOrEqual(6);
    const url = `https://www.room714.com${path(clave, "es")}`;
    const faq = faqSchema({ url, items: T.faq.items });
    expect(faq["@type"]).toBe("FAQPage");
    expect(faq.mainEntity.map((q) => [q.name, q.acceptedAnswer.text])).toEqual(T.faq.items.map(({ q, a }) => [q, a]));
  });

  it("los formularios llevan el título del encargo", () => {
    expect(SOFTWARE_A_MEDIDA.formulario.titulo).toBe("Pide tu revisión gratuita (45 min)");
    expect(AUTOMATIZACION_IA.formulario.titulo).toBe("Pide tu revisión de procesos gratuita (45 min)");
  });

  it("Automatización con IA no tiene calculadora y enlaza a la de Software a medida", () => {
    expect(AUTOMATIZACION_IA).not.toHaveProperty("calculadora");
    expect(AUTOMATIZACION_IA.formulario.conCalculo).toBeNull();
    expect(enlaces(AUTOMATIZACION_IA)).toContainEqual(
      expect.objectContaining({ clave: "softwareAMedida", ancla: "calculadora" }),
    );
  });

  it("las dos páginas se enlazan entre sí y a Cómo trabajamos", () => {
    const de = (T) => enlaces(T).map((e) => e.clave);
    expect(de(SOFTWARE_A_MEDIDA)).toEqual(expect.arrayContaining(["automatizacionIa", "comoTrabajamos"]));
    expect(de(AUTOMATIZACION_IA)).toEqual(expect.arrayContaining(["softwareAMedida", "comoTrabajamos"]));
  });

  it("todos los enlaces apuntan a rutas que existen en castellano", () => {
    const todos = [...enlaces(SOFTWARE_A_MEDIDA), ...enlaces(AUTOMATIZACION_IA), ...enlaces(ENLACES_SERVICIOS)];
    expect(todos.length).toBeGreaterThan(0);
    for (const e of todos) expect(() => path(e.clave, "es"), e.clave).not.toThrow();
  });

  it("la home y Cómo trabajamos enlazan a las dos páginas", () => {
    for (const frase of Object.values(ENLACES_SERVICIOS)) {
      expect(enlaces(frase).map((e) => e.clave)).toEqual(["softwareAMedida", "automatizacionIa"]);
    }
  });

  it("Producto para tu equipo y Producto para tus clientes enlazan a Software a medida; IA en el producto, a Automatización", () => {
    const claves = (k) => [es.situaciones[k].verTambien].flat().map((v) => v.clave);
    expect(claves("productoEquipo")).toEqual(["erpCrm", "softwareAMedida"]);
    expect(claves("productoClientes")).toEqual(["softwareAMedida"]);
    expect(claves("iaProducto")).toEqual(["automatizacionIa"]);
  });
});

describe("NDA: casos anónimos y sin cifras", () => {
  it.each(Object.entries(PAGINAS))("%s: ningún número en los textos, salvo los 45 minutos de la revisión", (_, T) => {
    const conCifras = textos(T).filter((t) => tieneCifra(t.replace(/\b45\b/g, "")));
    expect(conCifras).toEqual([]);
  });

  it.each(Object.entries(PAGINAS))("%s: el «hasta un 80 %» no sale fuera de la calculadora", (_, T) => {
    expect(textos(T).join(" ")).not.toMatch(/80\s*%/);
  });

  it.each(Object.entries(PAGINAS))("%s: los casos son 2 o 3 de los publicados, con titular y resumen sin cifras", (_, T) => {
    expect(T.casos.lista.length).toBeGreaterThanOrEqual(2);
    expect(T.casos.lista.length).toBeLessThanOrEqual(3);
    for (const { clave, etiqueta } of T.casos.lista) {
      expect(() => path(clave, "es")).not.toThrow();
      const caso = es.casos[clave];
      for (const t of [etiqueta, caso.heroTitle, caso.resumen]) expect(tieneCifra(t), `${clave}: ${t}`).toBe(false);
    }
  });
});
