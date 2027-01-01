import { describe, expect, it } from "vitest";
import datos from "../../../seo/compra-2027.data.json";
import { aplicarCambios } from "./cambiosDePosts.mjs";
import { problemasHeadTerms } from "./headTerms";
import { SOLO_ES } from "../routes.mjs";

const fila = { content: "<p>Uno.</p><p>Dos dos.</p>", metaTitle: "Antes" };

describe("aplicarCambios", () => {
  it("sustituye el fragmento y los metadatos, y es idempotente", () => {
    const cambio = { textos: [{ buscar: "Uno.</p>", poner: "Uno. Más.</p>" }], metaTitle: "Después" };
    const r = aplicarCambios(fila, cambio);
    expect(r).toEqual({ data: { content: "<p>Uno. Más.</p><p>Dos dos.</p>", metaTitle: "Después" }, errores: [] });
    expect(aplicarCambios({ ...fila, ...r.data }, cambio)).toEqual({ data: {}, errores: [] });
  });

  it("si el fragmento no está o está repetido, no cambia nada y lo dice", () => {
    for (const buscar of ["No está", "dos"]) {
      const r = aplicarCambios({ content: "<p>dos dos</p>" }, { textos: [{ buscar, poner: "x" }], metaTitle: "y" });
      expect(r.data).toEqual({});
      expect(r.errores).toHaveLength(1);
    }
  });
});

describe("seo/compra-2027.data.json", () => {
  it("title ≤ 60 con el sufijo y description ≤ 155", () => {
    for (const p of datos.posts) {
      if (p.metaTitle) expect([...`${p.metaTitle} | Room 714`].length, p.slug).toBeLessThanOrEqual(60);
      if (p.metaDescription) expect([...p.metaDescription].length, p.slug).toBeLessThanOrEqual(155);
    }
  });

  it("cada texto nuevo conserva lo que sustituye o lo declara, y no mete términos principales en los metadatos", () => {
    for (const p of datos.posts) {
      for (const t of p.textos) expect(t.poner.includes(t.buscar.replace(/<\/p>$/, "")) || t.reescribe === true, `${p.slug}: ${t.buscar}`).toBe(true);
      expect(problemasHeadTerms({ meta_title_es: p.metaTitle ?? "" })).toEqual([]);
    }
  });

  it("los enlaces nuevos van a páginas de venta o a posts, y cada página de venta recibe alguno", () => {
    const hrefs = datos.posts.flatMap((p) => p.textos.flatMap((t) => t.poner.split('href="').slice(1).map((s) => s.split('"')[0])));
    const venta = Object.values(SOLO_ES).map((r) => `/es${r}`);
    for (const h of hrefs) expect(venta.includes(h) || h.startsWith("/es/blog/"), h).toBe(true);
    for (const v of venta) expect(hrefs, v).toContain(v);
  });
});
