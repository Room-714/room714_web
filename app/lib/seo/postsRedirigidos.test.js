import { describe, expect, it } from "vitest";
import {
  POSTS_REDIRIGIDOS,
  estaRedirigido,
  redireccionesDePosts,
} from "@/app/lib/seo/postsRedirigidos.mjs";

describe("redireccionesDePosts", () => {
  it("construye la ruta completa con idioma", () => {
    expect(redireccionesDePosts()).toContainEqual({
      de: "/es/blog/diferencia-diseno-de-producto-y-diseno-ux",
      a: "/es/blog/diferencia-entre-diseno-de-producto-y-diseno-ux",
    });
    expect(redireccionesDePosts()).toContainEqual({
      de: "/en/blog/product-design-vs-ux-design-when-it-matters",
      a: "/en/blog/difference-between-product-design-and-ux-design",
    });
  });

  it("no encadena saltos: ningún destino es a su vez un origen", () => {
    const origenes = new Set(redireccionesDePosts().map((r) => r.de));
    for (const { a } of redireccionesDePosts()) {
      expect(origenes.has(a)).toBe(false);
    }
  });

  it("no repite orígenes", () => {
    const origenes = redireccionesDePosts().map((r) => r.de);
    expect(new Set(origenes).size).toBe(origenes.length);
  });
});

describe("fusión de los posts de validación (2026-12)", () => {
  const final = {
    es: "/es/blog/como-validar-una-idea-de-producto-digital",
    en: "/en/blog/how-to-validate-a-digital-product-idea",
  };
  const mapa = new Map(redireccionesDePosts().map((r) => [r.de, r.a]));

  it("el post de mayo va al de noviembre, en su idioma", () => {
    expect(mapa.get("/es/blog/construir-antes-de-validar-el-error-de-producto-que-destruye-startups")).toBe(final.es);
    expect(mapa.get("/en/blog/build-before-validating-the-product-mistake-killing-startups")).toBe(final.en);
  });

  it("lo que la consolidación de agosto mandaba al de mayo va directo al de noviembre (un salto)", () => {
    const viejos = {
      es: [
        "la-incomodidad-necesaria-definiendo-al-nuevo-product-manager",
        "el-filtro-contra-la-velocidad-vacia",
        "ia-no-es-un-problema-es-quizas-una-solucion-volviendo-al-jtbd",
        "volviendo-a-las-bases-el-ceo-del-producto",
        "el-minimum-lovable-product-mlp",
      ],
      en: [
        "necessary-discomfort-defining-the-new-product-manager",
        "the-filter-against-empty-speed",
        "ai-isnt-a-problem-its-maybe-a-solution-returning-to-jtbd",
        "back-to-basics-the-product-ceo",
        "the-minimum-lovable-product-mlp",
      ],
    };
    for (const lang of ["es", "en"]) {
      for (const slug of viejos[lang]) expect(mapa.get(`/${lang}/blog/${slug}`), slug).toBe(final[lang]);
    }
  });
});

describe("estaRedirigido", () => {
  it("excluye del sitemap los posts redirigidos, en su idioma", () => {
    for (const { lang, de } of POSTS_REDIRIGIDOS) {
      expect(estaRedirigido(lang, de)).toBe(true);
    }
  });

  it("deja en el sitemap el post principal", () => {
    expect(
      estaRedirigido("es", "diferencia-entre-diseno-de-producto-y-diseno-ux"),
    ).toBe(false);
    expect(
      estaRedirigido("en", "difference-between-product-design-and-ux-design"),
    ).toBe(false);
  });

  it("no confunde idiomas", () => {
    expect(
      estaRedirigido("en", "diferencia-diseno-de-producto-y-diseno-ux"),
    ).toBe(false);
  });
});
