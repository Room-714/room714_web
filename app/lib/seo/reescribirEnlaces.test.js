import { describe, expect, it } from "vitest";
import { reescribirEnlaces } from "./reescribirEnlaces.mjs";
import { POSTS_REDIRIGIDOS } from "./postsRedirigidos.mjs";

const origen = {
  es: "construir-antes-de-validar-el-error-de-producto-que-destruye-startups",
  en: "build-before-validating-the-product-mistake-killing-startups",
};
const destino = {
  es: "como-validar-una-idea-de-producto-digital",
  en: "how-to-validate-a-digital-product-idea",
};

describe("reescribirEnlaces", () => {
  it("los slugs son los de la 301 de postsRedirigidos (PR #116)", () => {
    for (const lang of ["es", "en"]) {
      const r = POSTS_REDIRIGIDOS.find((p) => p.lang === lang && p.de === origen[lang]);
      expect(r?.a, lang).toBe(destino[lang]);
    }
  });

  it("redirige los enlaces de otros posts al destino, en los dos idiomas", () => {
    const html =
      `<p>Ver <a href="/es/blog/${origen.es}">validación</a> y ` +
      `<a target="_blank" class="x" href="https://www.room714.com/en/blog/${origen.en}/">building</a>.</p>`;
    const r = reescribirEnlaces(html, { origen, destino });
    expect(r.contenido).toBe(
      `<p>Ver <a href="/es/blog/${destino.es}">validación</a> y ` +
        `<a target="_blank" class="x" href="/en/blog/${destino.en}">building</a>.</p>`,
    );
    expect(r.cambios).toEqual([
      { tipo: "redirigido", texto: "validación" },
      { tipo: "redirigido", texto: "building" },
    ]);
  });

  it("conserva el ancla de la URL", () => {
    const r = reescribirEnlaces(`<a href="/es/blog/${origen.es}#coste">x</a>`, { origen, destino });
    expect(r.contenido).toBe(`<a href="/es/blog/${destino.es}#coste">x</a>`);
  });

  it("en el post de destino quita el enlace y deja el texto", () => {
    const html = `<p>Los equipos ya <a href="/es/blog/${origen.es}" rel="x">llevan <strong>semanas</strong></a> construyendo.</p>`;
    const r = reescribirEnlaces(html, { origen, destino, esDestino: true });
    expect(r.contenido).toBe("<p>Los equipos ya llevan <strong>semanas</strong> construyendo.</p>");
    expect(r.cambios).toEqual([{ tipo: "quitado", texto: "llevan semanas" }]);
  });

  it("no toca slugs que solo empiezan igual ni el texto plano", () => {
    const html = `<p>construir antes de validar <a href="/es/blog/${origen.es}-2">otro</a></p>`;
    const r = reescribirEnlaces(html, { origen, destino });
    expect(r.contenido).toBe(html);
    expect(r.cambios).toEqual([]);
  });

  it("idempotente: una segunda pasada no cambia nada", () => {
    const html = `<a href="/es/blog/${origen.es}">a</a>`;
    const una = reescribirEnlaces(html, { origen, destino }).contenido;
    expect(reescribirEnlaces(una, { origen, destino })).toEqual({ contenido: una, cambios: [] });
  });
});
