import { describe, expect, it } from "vitest";
import {
  buildSeoBlock,
  recortarDescripcion,
  reescribirDescripcion,
  reescribirDescripcionesLargas,
  validateGenerated,
} from "./generator";
import { insertLinkAroundPhrase } from "./backlinker";
import { ABOUT_ANCHORS } from "../seo/clusters";

// Borrador mínimo que pasa la validación estructural; cada test cambia lo
// que necesita.
function draft(overrides = {}) {
  return {
    title_es: "Reducir el abandono en el alta de tu SaaS",
    title_en: "Reduce sign-up drop-off in your SaaS",
    slug_es: "reducir-abandono-alta",
    slug_en: "reduce-sign-up-drop-off",
    tags_es: ["ux"],
    tags_en: ["ux"],
    content_es:
      '<p>Apertura.</p><h2>Sección: idea</h2><p>Medio, <a href="/es/blog/como-medir-la-experiencia-de-cliente-en-un-producto-digital">cómo medir la experiencia</a>.</p><p>Cierre, <a href="/es/producto-para-tus-clientes">rediseñamos el alta</a> y <a href="/es/como-trabajamos">cómo trabajamos</a>.</p>',
    content_en:
      '<p>Opening.</p><h2>Section: idea</h2><p>Middle, <a href="/en/blog/how-to-measure-customer-experience-digital-product">how to measure it</a>.</p><p>Closing, <a href="/en/product-for-your-customers">we redesign sign-up</a> and <a href="/en/how-we-work">how we work</a>.</p>',
    image_query: "calm desk",
    meta_description_es: "Descripción en español de longitud razonable.",
    meta_description_en: "A reasonably sized English description.",
    cluster: "C2",
    target_query_es: "reducir el abandono en el alta",
    target_query_en: "reduce sign-up drop-off",
    meta_title_es: "Reducir el abandono en el alta",
    meta_title_en: "Reduce sign-up drop-off",
    ...overrides,
  };
}

describe("validateGenerated · reglas de posicionamiento", () => {
  it("conserva el enlace a la página del cluster (antes lo borraba el saneado)", () => {
    const out = validateGenerated(draft(), { category: "UX" });
    expect(out.content_es).toContain('href="/es/producto-para-tus-clientes"');
    expect(out.content_en).toContain('href="/en/product-for-your-customers"');
    expect(out.seo.warnings).toEqual([]);
  });

  it("sigue quitando enlaces a páginas no permitidas", () => {
    const out = validateGenerated(
      draft({
        content_es:
          '<p>Apertura <a href="/es/hablemos">habla</a>.</p><h2>S: i</h2><p>Cierre, <a href="/es/producto-para-tus-clientes">rediseñamos</a>.</p>',
      }),
      { category: "UX" },
    );
    expect(out.content_es).not.toContain('href="/es/hablemos"');
    expect(out.content_es).toContain("Apertura habla.");
  });

  it("añade la frase de respaldo si falta el enlace al cluster", () => {
    const out = validateGenerated(
      draft({ content_es: "<p>Apertura.</p><h2>S: i</h2><p>Cierre sin enlace.</p>" }),
      { category: "UX" },
    );
    expect(out.content_es).toMatch(/Cierre sin enlace\. .*<a href="\/es\/producto-para-tus-clientes">.+<\/a>.*<\/p>$/);
    expect(out.seo.warnings.join()).toMatch(/sin enlace/);
  });

  it("deja un solo enlace al cluster y un solo caso por idioma", () => {
    const html =
      '<p><a href="/es/producto-para-tus-clientes">uno</a> y <a href="/es/producto-para-tus-clientes">dos</a>.</p><h2>S: i</h2>' +
      '<p><a href="/es/casos/saas-soporte-autogestion">caso A</a> y <a href="/es/casos/ia-ecommerce-sin-tocar-la-tienda">caso B</a>.</p>';
    const out = validateGenerated(draft({ content_es: html }), { category: "UX" });
    expect(out.content_es.match(/producto-para-tus-clientes/g)).toHaveLength(1);
    expect(out.content_es).toContain("dos");
    expect(out.content_es).toContain('href="/es/casos/saas-soporte-autogestion"');
    expect(out.content_es).not.toContain('href="/es/casos/ia-ecommerce-sin-tocar-la-tienda"');
  });

  it("descarta un meta title largo y recorta una description larga sin dejarla a medias", () => {
    const out = validateGenerated(
      draft({
        meta_title_es: "Un meta title que se pasa claramente de cuarenta y nueve caracteres",
        meta_description_es: "palabra ".repeat(30).trim(),
      }),
      { category: "UX" },
    );
    expect(out.meta_title_es).toBeNull();
    expect([...out.meta_description_es].length).toBeLessThanOrEqual(155);
    expect(out.meta_description_es.endsWith("palabra…")).toBe(true);
    expect(out.seo.descripcionesLargas.es).toBe("palabra ".repeat(30).trim());
  });

  it("avisa si el título persigue una búsqueda reservada a una página", () => {
    const out = validateGenerated(draft({ title_es: "Guía de diseño de producto digital" }), { category: "UX" });
    expect(out.seo.warnings.join()).toMatch(/búsqueda reservada "diseño de producto digital"/);
  });

  it("usa el cluster de la categoría si el modelo devuelve uno inválido", () => {
    const out = validateGenerated(
      draft({
        cluster: "X9",
        content_es: '<p>A.</p><h2>S: i</h2><p>B <a href="/es/empezar-de-cero">idea</a>.</p>',
        content_en: '<p>A.</p><h2>S: i</h2><p>B <a href="/en/starting-from-scratch">idea</a>.</p>',
      }),
      { category: "PRODUCT" },
    );
    expect(out.cluster).toBe("C1");
    expect(out.content_es).toContain('href="/es/empezar-de-cero"');
  });
  it("un post nuevo no puede caer en IA: pasa al cluster de su categoría", () => {
    const out = validateGenerated(draft({ cluster: "IA" }), { category: "TECH" });
    expect(out.cluster).toBe("C3");
    expect(out.seo.warnings.join()).toMatch(/cluster "IA" no válido/);
  });
});

describe("validateGenerated · cluster y búsqueda del día", () => {
  const busqueda = "cómo reducir el abandono en el alta";

  it("fija el cluster del día aunque el modelo devuelva otro, y enlaza a su página", () => {
    const out = validateGenerated(draft({ cluster: "C3" }), { category: "UX", cluster: "C2" });
    expect(out.cluster).toBe("C2");
    expect(out.seo.warnings.join()).toMatch(/distinto del cluster del día; se usa C2/);
    expect(out.content_es).toContain('href="/es/producto-para-tus-clientes"');
  });

  it("fija la búsqueda objetivo en target_query_es", () => {
    const out = validateGenerated(draft({ target_query_es: "otra cosa" }), { category: "UX", cluster: "C2", targetQuery: busqueda });
    expect(out.target_query_es).toBe(busqueda);
    expect(out.seo.targetQuery.es).toBe(busqueda);
  });

  it("sin avisos si título, meta description y primer párrafo responden a la búsqueda", () => {
    const out = validateGenerated(
      draft({
        target_query_es: busqueda,
        meta_description_es: "Cómo reducir el abandono en el alta de un producto digital, paso a paso y con métricas.",
        content_es:
          '<p>Reducir el abandono en el alta empieza por medirlo, <a href="/es/blog/como-medir-la-experiencia-de-cliente-en-un-producto-digital">así</a>.</p><h2>Sección: idea</h2><p>Cierre, <a href="/es/producto-para-tus-clientes">rediseñamos el alta</a> y <a href="/es/como-trabajamos">cómo trabajamos</a>.</p>',
      }),
      { category: "UX", cluster: "C2", targetQuery: busqueda },
    );
    expect(out.seo.warnings).toEqual([]);
  });

  it("avisa de cada pieza que no responde a la búsqueda", () => {
    const out = validateGenerated(draft({ title_es: "Un título que va de otra cosa", target_query_es: busqueda }), {
      category: "UX",
      cluster: "C2",
      targetQuery: busqueda,
    });
    const avisos = out.seo.warnings.join("\n");
    expect(avisos).toMatch(/title_es no recoge la búsqueda objetivo/);
    expect(avisos).toMatch(/meta_description_es no recoge la búsqueda objetivo/);
    expect(avisos).toMatch(/primer párrafo no recoge la búsqueda objetivo/);
  });
});

// La del post del 07/10/2026 ("Cómo medir la experiencia de cliente…"), que
// salió cortada en "de forma que". El final es una reconstrucción plausible.
const LARGA_07_10 =
  "NPS, CSAT, tiempo en sesión: métricas que tranquilizan pero no informan. Así se mide la experiencia de cliente en un producto digital de forma que el equipo sepa qué cambiar.";

describe("recortarDescripcion", () => {
  it("no toca una description que cabe", () => {
    expect(recortarDescripcion("Corta y completa.", 155)).toBe("Corta y completa.");
  });

  it("acaba en la última frase completa si conserva dos tercios del límite", () => {
    const texto = "Primera frase que ocupa bastante sitio para llegar lejos en la description. Segunda frase que también es larga. Tercera que ya no cabe entera en el límite.";
    const out = recortarDescripcion(texto, 120);
    expect(out).toBe("Primera frase que ocupa bastante sitio para llegar lejos en la description. Segunda frase que también es larga.");
  });

  it("sin frase completa útil, corta por palabra, quita las colgantes y cierra con …", () => {
    const out = recortarDescripcion(LARGA_07_10, 155);
    expect([...out].length).toBeLessThanOrEqual(155);
    expect(out.endsWith("…")).toBe(true);
    expect(out).not.toMatch(/\b(que|de|el|con)…$/);
  });
});

describe("reescribirDescripcion", () => {
  const cliente = (texto) => ({ messages: { create: async () => ({ content: [{ type: "text", text: texto }] }) } });
  const busqueda = "cómo medir la experiencia de cliente en un producto digital";

  it("devuelve la reescritura de la IA si cabe", async () => {
    const nueva = "NPS, CSAT, tiempo en sesión: métricas que tranquilizan pero no informan. Cómo medir la experiencia de cliente en un producto digital con datos útiles.";
    expect(await reescribirDescripcion({ client: cliente(`"${nueva}"`), texto: LARGA_07_10, busqueda, lang: "es" })).toBe(nueva);
  });

  it("descarta una reescritura que se pasa o que se queda corta", async () => {
    expect(await reescribirDescripcion({ client: cliente("x".repeat(160)), texto: LARGA_07_10, busqueda, lang: "es" })).toBeNull();
    expect(await reescribirDescripcion({ client: cliente("Muy corta."), texto: LARGA_07_10, busqueda, lang: "es" })).toBeNull();
  });

  it("si la API falla, devuelve null sin romper nada", async () => {
    const roto = { messages: { create: async () => { throw new Error("529 overloaded"); } } };
    expect(await reescribirDescripcion({ client: roto, texto: LARGA_07_10, busqueda, lang: "es" })).toBeNull();
  });
});

describe("reescribirDescripcionesLargas", () => {
  it("sustituye el recorte por la reescritura y lo deja en los avisos", async () => {
    const out = validateGenerated(draft({ meta_description_es: LARGA_07_10 }), { category: "UX" });
    expect(out.meta_description_es.endsWith("…")).toBe(true);
    const nueva = "NPS, CSAT, tiempo en sesión: métricas que tranquilizan pero no informan. Cómo medir la experiencia de cliente en un producto digital con datos útiles.";
    const client = { messages: { create: async () => ({ content: [{ type: "text", text: nueva }] }) } };
    await reescribirDescripcionesLargas(out, client);
    expect(out.meta_description_es).toBe(nueva);
    expect(out.seo.warnings.join()).toMatch(/meta_description reescrita por la IA/);
  });

  it("si no puede reescribirla, se queda el recorte", async () => {
    const out = validateGenerated(draft({ meta_description_es: LARGA_07_10 }), { category: "UX" });
    const recorte = out.meta_description_es;
    const roto = { messages: { create: async () => { throw new Error("caída"); } } };
    await reescribirDescripcionesLargas(out, roto);
    expect(out.meta_description_es).toBe(recorte);
    expect(out.seo.warnings.join()).toMatch(/se queda recortada/);
  });
});

describe("buildSeoBlock", () => {
  it("con cluster y búsqueda del día, los da como obligatorios", () => {
    const block = buildSeoBlock("PRODUCT", { cluster: "C1", targetQuery: "qué es el discovery de producto digital" });
    expect(block).toContain("Cluster del día: **C1**. Es obligatorio");
    expect(block).toContain("**C1** — Ideación y discovery de producto digital ← CLUSTER DEL DÍA");
    expect(block).toContain('### Búsqueda objetivo de hoy (OBLIGATORIA)\n"qué es el discovery de producto digital"');
    expect(block).toContain("el PRIMER párrafo de `content_es` responden a esta búsqueda");
  });

  it("sin búsqueda, el cluster sigue siendo una sugerencia como antes", () => {
    const block = buildSeoBlock("PRODUCT");
    expect(block).toContain("Cluster sugerido: **C1**");
    expect(block).not.toContain("Búsqueda objetivo de hoy");
  });

  it("sugiere el cluster de la categoría y lista búsquedas prohibidas y URLs", () => {
    const block = buildSeoBlock("TECH");
    expect(block).toContain("Cluster sugerido: **C3**");
    expect(block).toContain("/es/producto-para-tu-equipo");
    expect(block).toContain('"empresa de producto digital"');
    expect(block).toContain("/en/cases/saas-support-self-service");
  });

  it("no ofrece el cluster IA a los posts nuevos", () => {
    const block = buildSeoBlock("TECH");
    expect(block).not.toContain("**IA**");
    expect(block).not.toContain("/es/ia-en-el-producto");
  });
});

describe("insertLinkAroundPhrase", () => {
  it("no envuelve la frase si cae dentro de un enlace existente", () => {
    const html = '<p>Cuando <a href="/es/producto-para-tus-clientes">rediseñamos el alta</a> medimos el alta.</p>';
    const out = insertLinkAroundPhrase({ html, phrase: "el alta", href: "/es/blog/x" });
    expect(out.replaced).toBe(true);
    expect(out.html).toBe(
      '<p>Cuando <a href="/es/producto-para-tus-clientes">rediseñamos el alta</a> medimos <a href="/es/blog/x">el alta</a>.</p>',
    );
  });

  it("no envuelve la frase si solo aparece dentro de un atributo", () => {
    const html = '<p><a href="/es/blog/el-alta">texto</a> y nada más.</p>';
    expect(insertLinkAroundPhrase({ html, phrase: "el-alta", href: "/es/blog/y" }).replaced).toBe(false);
  });
});

// Posts nuevos: un enlace al post principal del cluster y otro a Cómo
// trabajamos, que existan y sin repetirse.
describe("validateGenerated · post principal y Cómo trabajamos", () => {
  const PILAR_ES = "/es/blog/como-medir-la-experiencia-de-cliente-en-un-producto-digital";
  const PILAR_EN = "/en/blog/how-to-measure-customer-experience-digital-product";
  const sinEnlaces = {
    content_es:
      '<p>Apertura.</p><h2>Uno: a</h2><p>Cuerpo.</p><h2>Dos: b</h2><p>Cierre, <a href="/es/producto-para-tus-clientes">rediseñamos el alta</a>.</p>',
    content_en:
      '<p>Opening.</p><h2>One: a</h2><p>Body.</p><h2>Two: b</h2><p>Closing, <a href="/en/product-for-your-customers">we redesign sign-up</a>.</p>',
  };
  const contar = (html, href) => (html.match(new RegExp(`href="${href}"`, "g")) || []).length;
  const corpusCon = (slugEs, slugEn, extra = {}) => [
    { id: 1, published: true, date: new Date("2026-01-01"), es: { slug: slugEs }, en: { slug: slugEn }, ...extra },
  ];

  it("añade los dos enlaces si faltan: el principal en el cuerpo y Cómo trabajamos al final", () => {
    const out = validateGenerated(draft(sinEnlaces), { category: "UX", cluster: "C2" });
    for (const [lang, pilar, about] of [
      ["es", PILAR_ES, "/es/como-trabajamos"],
      ["en", PILAR_EN, "/en/how-we-work"],
    ]) {
      const html = out[`content_${lang}`];
      expect(contar(html, pilar)).toBe(1);
      expect(contar(html, about)).toBe(1);
      // El principal va antes del segundo h2 (cuerpo), no en el cierre.
      expect(html.indexOf(pilar)).toBeLessThan(html.lastIndexOf("<h2>"));
      expect(html.lastIndexOf(about)).toBeGreaterThan(html.lastIndexOf("<h2>"));
    }
    expect(out.seo.warnings.join("\n")).toMatch(/sin enlace al post principal/);
  });

  it("deja uno solo de cada si el modelo los repite", () => {
    const rep = (h) => `<a href="${h}">a</a> <a href="${h}">b</a>`;
    const out = validateGenerated(
      draft({
        content_es: `<p>Apertura ${rep(PILAR_ES)}.</p><h2>S: i</h2><p>${rep("/es/como-trabajamos")} <a href="/es/producto-para-tus-clientes">c</a>.</p>`,
      }),
      { category: "UX", cluster: "C2" },
    );
    expect(contar(out.content_es, PILAR_ES)).toBe(1);
    expect(contar(out.content_es, "/es/como-trabajamos")).toBe(1);
  });

  it("enlaza el principal del cluster del día, no el de otro", () => {
    const out = validateGenerated(draft(sinEnlaces), { category: "TECH", cluster: "C3" });
    expect(out.content_es).toContain('href="/es/blog/fases-del-desarrollo-de-un-producto-digital"');
    expect(out.content_es).not.toContain(PILAR_ES);
  });

  it("no enlaza el principal desde sí mismo", () => {
    const out = validateGenerated(
      draft({
        slug_es: "como-medir-la-experiencia-de-cliente-en-un-producto-digital",
        content_es: `<p>Apertura <a href="${PILAR_ES}">auto</a>.</p><h2>S: i</h2><p><a href="/es/producto-para-tus-clientes">c</a>.</p>`,
      }),
      { category: "UX", cluster: "C2" },
    );
    expect(out.content_es).not.toContain(PILAR_ES);
    expect(out.content_es).toContain("Apertura auto.");
    // En inglés el slug es otro: ahí sí.
    expect(contar(out.content_en, PILAR_EN)).toBe(1);
  });

  it("respeta el slug actual de un post que se regenera", () => {
    const out = validateGenerated(draft(sinEnlaces), {
      category: "UX",
      cluster: "C2",
      slugsPropios: {
        es: "como-medir-la-experiencia-de-cliente-en-un-producto-digital",
        en: "how-to-measure-customer-experience-digital-product",
      },
    });
    expect(out.content_es).not.toContain(PILAR_ES);
    expect(out.content_en).not.toContain(PILAR_EN);
  });

  it("con corpus, solo enlaza el principal si está publicado y visible", () => {
    const publicado = corpusCon(
      "como-medir-la-experiencia-de-cliente-en-un-producto-digital",
      "how-to-measure-customer-experience-digital-product",
    );
    const ok = validateGenerated(draft(sinEnlaces), { category: "UX", cluster: "C2", corpus: publicado });
    expect(contar(ok.content_es, PILAR_ES)).toBe(1);

    const borrador = corpusCon(
      "como-medir-la-experiencia-de-cliente-en-un-producto-digital",
      "how-to-measure-customer-experience-digital-product",
      { published: false },
    );
    const no = validateGenerated(draft(), { category: "UX", cluster: "C2", corpus: borrador });
    expect(no.content_es).not.toContain(PILAR_ES);
    expect(no.seo.warnings.join("\n")).toMatch(/no se puede enlazar/);

    const ausente = validateGenerated(draft(sinEnlaces), { category: "UX", cluster: "C2", corpus: [] });
    expect(ausente.content_es).not.toContain(PILAR_ES);
  });

  it("el anclaje de respaldo de Cómo trabajamos sale de la lista y varía entre posts", () => {
    const anclas = new Set();
    for (const slug of ["a-b", "otro-post", "tercero-mas", "uno-cuatro", "post-cinco", "seis-seis"]) {
      const out = validateGenerated(draft({ ...sinEnlaces, slug_es: slug }), { category: "UX", cluster: "C2" });
      const ancla = out.content_es.match(/<a href="\/es\/como-trabajamos">([^<]+)<\/a>/)[1];
      expect(ABOUT_ANCHORS.es).toContain(ancla);
      anclas.add(ancla);
    }
    expect(anclas.size).toBeGreaterThan(1);
  });
});

describe("buildSeoBlock · enlaces al principal y a Cómo trabajamos", () => {
  it("pide los dos enlaces con sus URLs literales y un anclaje de la lista", () => {
    const bloque = buildSeoBlock("UX", { cluster: "C2", anchorSeed: "x" });
    expect(bloque).toContain("/es/blog/como-medir-la-experiencia-de-cliente-en-un-producto-digital");
    expect(bloque).toContain("/en/blog/how-to-measure-customer-experience-digital-product");
    expect(bloque).toContain("`/es/como-trabajamos`");
    expect(bloque).toContain("`/en/how-we-work`");
    expect(ABOUT_ANCHORS.es.some((a) => bloque.includes(`"${a}"`))).toBe(true);
  });
});

describe("buildSeoBlock · temas aprobados con una búsqueda reservada", () => {
  it("permite solo las reservadas del tema del día, en los dos idiomas", () => {
    const bloque = buildSeoBlock("UX", {
      cluster: "C2",
      targetQuery: "Cómo elegir un estudio de producto digital en Madrid",
    });
    expect(bloque).toContain('Excepción de hoy: la búsqueda objetivo está aprobada aunque contiene "estudio de producto digital" (EN: "digital product studio")');
  });

  it("sin tema aprobado no hay excepción", () => {
    const bloque = buildSeoBlock("UX", { cluster: "C2", targetQuery: "cómo reducir el abandono en el alta de clientes" });
    expect(bloque).not.toContain("Excepción de hoy");
  });
});
