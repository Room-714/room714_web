import { describe, expect, it } from "vitest";
import {
  ABOUT_ANCHORS,
  CLUSTERS_POSICIONAMIENTO,
  PILLAR_POSTS,
  RESERVED_QUERIES,
  aboutAnchorFor,
  aboutHref,
  clusterOfContent,
  pillarForRelated,
  pillarHref,
  relatedConPilar,
} from "./clusters";
import { faqSchema, serviceSchema } from "./schema";
import es from "../../dictionaries/es.json";
import en from "../../dictionaries/en.json";

describe("posts principales de cada cluster", () => {
  it("hay uno por cluster del posicionamiento y en los dos idiomas", () => {
    for (const c of CLUSTERS_POSICIONAMIENTO) {
      expect(PILLAR_POSTS[c].es).toMatch(/^[a-z0-9-]+$/);
      expect(PILLAR_POSTS[c].en).toMatch(/^[a-z0-9-]+$/);
    }
    expect(pillarHref("C1", "es")).toBe("/es/blog/que-es-el-discovery-de-producto-digital");
    expect(pillarHref("IA", "es")).toBeNull();
  });

  it("Cómo trabajamos tiene su URL por idioma", () => {
    expect(aboutHref("es")).toBe("/es/como-trabajamos");
    expect(aboutHref("en")).toBe("/en/how-we-work");
  });

  it("los anclajes no usan la búsqueda de la home", () => {
    expect(ABOUT_ANCHORS.es).not.toContain("empresa de producto digital");
    expect(ABOUT_ANCHORS.en).not.toContain("digital product company");
    expect(RESERVED_QUERIES.es).toContain("empresa de producto digital");
    expect(ABOUT_ANCHORS.es).toContain(aboutAnchorFor("cualquier-slug", "es"));
  });

  it("un enlace a Cómo trabajamos no cambia el cluster deducido del post", () => {
    const html = '<p><a href="/es/como-trabajamos">x</a> <a href="/es/empezar-de-cero">y</a></p>';
    expect(clusterOfContent(html, "es")).toBe("C1");
  });
});

describe("Artículos relacionados con el post principal", () => {
  const post = (id, slug) => ({ id, slug });
  const pilarC2 = post(9, PILLAR_POSTS.C2.es);
  const todos = [post(1, "a"), post(2, "b"), pilarC2, post(3, "c")];

  it("encuentra el principal del cluster entre los posts ya cargados", () => {
    expect(pillarForRelated({ cluster: "C2", slug: "a", lang: "es", posts: todos })).toBe(pilarC2);
  });

  it("no lo muestra en él mismo, sin cluster o si no está publicado", () => {
    expect(pillarForRelated({ cluster: "C2", slug: PILLAR_POSTS.C2.es, lang: "es", posts: todos })).toBeNull();
    expect(pillarForRelated({ cluster: null, slug: "a", lang: "es", posts: todos })).toBeNull();
    expect(pillarForRelated({ cluster: "IA", slug: "a", lang: "es", posts: todos })).toBeNull();
    expect(pillarForRelated({ cluster: "C2", slug: "a", lang: "es", posts: [post(1, "a")] })).toBeNull();
  });

  it("lo pone delante sin cambiar el tamaño del bloque", () => {
    const rel = [post(1, "a"), post(2, "b"), post(3, "c")];
    expect(relatedConPilar(rel, pilarC2, 3).map((p) => p.id)).toEqual([9, 1, 2]);
  });

  it("si ya estaba, lo sube al principio sin duplicarlo", () => {
    const rel = [post(1, "a"), pilarC2, post(3, "c")];
    expect(relatedConPilar(rel, pilarC2, 3).map((p) => p.id)).toEqual([9, 1, 3]);
  });

  it("sin principal, los relacionados quedan igual", () => {
    const rel = [post(1, "a")];
    expect(relatedConPilar(rel, null, 6)).toBe(rel);
  });
});

describe("Cómo trabajamos · contenido y datos estructurados", () => {
  for (const [lang, dict] of [
    ["es", es],
    ["en", en],
  ]) {
    it(`${lang}: tres fases, una por cluster, y 4-5 preguntas`, () => {
      expect(dict.about.fases.items.map((f) => f.cluster)).toEqual(CLUSTERS_POSICIONAMIENTO);
      expect(dict.about.faq.items.length).toBeGreaterThanOrEqual(4);
      expect(dict.about.faq.items.length).toBeLessThanOrEqual(5);
    });

    it(`${lang}: FAQPage con el texto de la página`, () => {
      const url = `https://www.room714.com${aboutHref(lang)}`;
      const faq = faqSchema({ url, items: dict.about.faq.items });
      expect(faq["@type"]).toBe("FAQPage");
      expect(faq.mainEntity[0].name).toBe(dict.about.faq.items[0].q);
      expect(faq.mainEntity[0].acceptedAnswer.text).toBe(dict.about.faq.items[0].a);
    });

    it(`${lang}: Service propio`, () => {
      const s = serviceSchema({ clave: "comoTrabajamos", lang, url: "https://x/y", description: "d" });
      expect(s["@type"]).toBe("Service");
      expect(s.name).toBe(dict.about.fases.title);
    });
  }

  it("el title, la description y el H1 no cambian", () => {
    expect(es.about.seo.title).toBe("Estudio de producto digital en Madrid | Room 714");
    expect(en.about.seo.title).toBe("How we work: a digital product studio in Madrid | Room 714");
    expect(es.about.hero.title).toBe(
      "No somos una agencia al uso ni una consultora. Somos un estudio de producto digital",
    );
  });
});
