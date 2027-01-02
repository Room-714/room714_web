import { describe, expect, it } from "vitest";
import { buildSeoSection, tieneAvisos } from "./draftReady";

const base = {
  cluster: "C1",
  clusterName: "Ideación y discovery de producto digital",
  busqueda: "qué es el discovery de producto digital",
  busquedaDeLaLista: { busqueda: "qué es el discovery de producto digital", posicion: 1, total: 8 },
  sinBusquedas: false,
  clusterDelDia: "C1",
  sinEnlaceCluster: [],
};

describe("tieneAvisos", () => {
  it("un post sin problemas no manda correo", () => {
    expect(tieneAvisos(base)).toBe(false);
    expect(tieneAvisos({ ...base, borradorPorTerminos: null })).toBe(false);
    expect(tieneAvisos(null)).toBe(false);
  });

  it("borrador, lista agotada o enlace ausente sí lo mandan", () => {
    expect(tieneAvisos({ ...base, borradorPorTerminos: ["x"] })).toBe(true);
    expect(tieneAvisos({ ...base, sinBusquedas: true })).toBe(true);
    expect(tieneAvisos({ ...base, sinEnlaceCluster: ["es"] })).toBe(true);
  });
});

describe("buildSeoSection", () => {
  it("muestra el cluster y la búsqueda objetivo con su posición en la lista", () => {
    const html = buildSeoSection(base);
    expect(html).toContain("C1 · Ideación y discovery de producto digital");
    expect(html).toContain("qué es el discovery de producto digital");
    expect(html).toContain("n.º 1 de 8");
    expect(html).not.toContain("⚠");
  });

  it("avisa si el post no enlaza a la página de su cluster", () => {
    const html = buildSeoSection({ ...base, sinEnlaceCluster: ["es", "en"] });
    expect(html).toContain("⚠ El post no enlaza a la página de su cluster en ES ni en EN");
  });

  it("avisa si se acabaron las búsquedas del cluster", () => {
    const html = buildSeoSection({
      ...base,
      busqueda: "otra búsqueda que eligió la IA",
      busquedaDeLaLista: null,
      sinBusquedas: true,
    });
    expect(html).toContain("No quedan búsquedas sin cubrir en la lista de C1");
    expect(html).toContain("elegida por la IA, no de la lista");
  });

  it("avisa de que el post se guardó como borrador por términos principales", () => {
    const html = buildSeoSection({ ...base, borradorPorTerminos: ['ES: slug_es contiene "empresa de producto digital"'] });
    expect(html).toContain("Guardado como BORRADOR: no se publicará a las 07:30.");
    expect(html).toContain("slug_es contiene &quot;empresa de producto digital&quot;");
  });

  it("escapa el HTML de la búsqueda", () => {
    expect(buildSeoSection({ ...base, busqueda: "<b>x</b>", busquedaDeLaLista: null })).toContain("&lt;b&gt;x&lt;/b&gt;");
  });

  it("sin datos de posicionamiento no añade nada", () => {
    expect(buildSeoSection(null)).toBe("");
  });
});
