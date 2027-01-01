import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("./anthropic", () => ({ getAnthropicClient: vi.fn(), MODEL: "claude-test-model" }));
vi.mock("@/app/lib/prisma", () => ({ prisma: {} }));

import { buildSeoBlock, validateGenerated } from "./generator";
import { diaQueToca, objetivoDelDia } from "./orchestrator";
import { buildPlanPrompt } from "./planificador";
import { BUSQUEDAS_DE_COMPRA } from "../seo/compra";

const ERP = "/es/producto-para-tu-equipo/erp-crm-a-medida";
const enlacesA = (html, href) => html.split(`href="${href}"`).length - 1;

const post = (cambios = {}) => ({
  title_es: "Cuándo cambiar de ERP: las señales",
  title_en: "When to change your ERP: the signs",
  slug_es: "cuando-cambiar-de-erp",
  slug_en: "when-to-change-erp",
  tags_es: ["erp"],
  tags_en: ["erp"],
  content_es: "<p>Apertura.</p><h2>Señales: cuáles</h2><p>Cuerpo.</p><h2>Cierre: qué hacer</h2><p>Fin.</p>",
  content_en: "<p>Opening.</p><h2>Signs: which</h2><p>Body.</p><h2>Closing: what to do</h2><p>End.</p>",
  image_query: "office",
  meta_description_es: "Cuándo cambiar de ERP.",
  meta_description_en: "When to change your ERP.",
  cluster: "C3",
  target_query_es: "cuándo cambiar de ERP",
  target_query_en: "when to change ERP",
  meta_title_es: "Cuándo cambiar de ERP",
  meta_title_en: "When to change ERP",
  ...cambios,
});
const validar = (cambios, targetQuery = "cuándo cambiar de ERP") =>
  validateGenerated(post(cambios), { category: "TECH", cluster: "C3", targetQuery });

beforeEach(() => {
  vi.spyOn(console, "warn").mockImplementation(() => {});
});

describe("enlace a la página de venta en los posts de compra", () => {
  it("si falta en español, añade la frase de respaldo; en inglés no hay página que enlazar", () => {
    const data = validar();
    expect(enlacesA(data.content_es, ERP)).toBe(1);
    expect(data.content_en).not.toContain("erp-crm-a-medida");
    expect(data.seo.warnings.join()).toContain(`es: sin enlace a ${ERP}`);
  });

  it("si está más de una vez, deja el primero", () => {
    const a = `<a href="${ERP}">un sistema propio</a>`;
    const data = validar({ content_es: `<p>${a}</p><h2>X: y</h2><p>${a}</p>` });
    expect(enlacesA(data.content_es, ERP)).toBe(1);
  });

  it("un post que no es de compra no lo lleva", () => {
    expect(enlacesA(validar({}, "deuda técnica en productos digitales").content_es, ERP)).toBe(0);
  });

  it("el prompt lo pide solo en los posts de compra", () => {
    const con = buildSeoBlock("TECH", { cluster: "C3", targetQuery: "cuándo cambiar de ERP" });
    expect(con).toContain("página de venta");
    expect(con).toContain(`\`${ERP}\``);
    const sin = buildSeoBlock("TECH", { cluster: "C3", targetQuery: "deuda técnica en productos digitales" });
    expect(sin).not.toContain("página de venta");
  });
});

describe("la cola de compra va antes que la rotación de clusters", () => {
  const publicado = (title_es) => ({ title_es, slug_es: "x" });
  const todos = BUSQUEDAS_DE_COMPRA.map((b) => publicado(b.busqueda));
  // C3 es el último publicado: por rotación tocaría otro cluster.
  const corpus = [{ id: 1, category: "TECH", date: new Date("2026-12-24T06:30:00Z"), published: true }];

  it("mientras quede alguna sin cubrir, el día es de compra y sale la primera libre", () => {
    const existentes = todos.slice(0, 1);
    const dia = diaQueToca(existentes, corpus);
    expect(dia).toMatchObject({ cluster: "C3", category: "TECH", compra: true });
    expect(objetivoDelDia(dia, existentes, corpus, []).busqueda).toBe(BUSQUEDAS_DE_COMPRA[1].busqueda);
  });

  it("con la cola agotada vuelve la rotación por cluster", () => {
    const dia = diaQueToca(todos, corpus);
    expect(dia.cluster).toBe("C2");
    expect(dia.compra).toBeUndefined();
  });

  it("las descartadas a mano se saltan, y si no queda ninguna sigue la lista del cluster", () => {
    const evitar = BUSQUEDAS_DE_COMPRA.map((b) => b.busqueda);
    expect(diaQueToca([], corpus, evitar).compra).toBeUndefined();
    const objetivo = objetivoDelDia({ cluster: "C3", compra: true }, [], corpus, [...evitar]);
    expect(objetivo.busqueda).toBeTruthy();
    expect(evitar).not.toContain(objetivo.busqueda);
  });
});

describe("planificador", () => {
  it("prioriza al comprador y deja la observabilidad de agentes como prioridad baja cuando propone tema", () => {
    const prompt = buildPlanPrompt({ category: "TECH" });
    expect(prompt).toContain("Prioridad baja: observabilidad de agentes de IA");
    expect(buildPlanPrompt({ category: "TECH", temaFijo: "cuándo cambiar de ERP" })).not.toContain("Prioridad baja");
  });
});
