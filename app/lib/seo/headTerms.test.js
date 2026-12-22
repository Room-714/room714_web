import { describe, expect, it } from "vitest";
import {
  HEAD_TERMS,
  MAX_MENCIONES_CUERPO,
  contarMenciones,
  headTermsIn,
  normalizarParaTerminos,
  problemasHeadTerms,
  problemasDeTraducciones,
} from "./headTerms";
import { aboutHref, pillarHref } from "./clusters";
import { serviceSchema } from "./schema";

// Un borrador que cumple: long tail en slug, título y metaTitle, y cada
// término principal como mucho dos veces en el cuerpo.
const limpio = () => ({
  slug_es: "handoff-entre-diseno-y-desarrollo",
  slug_en: "design-to-development-handoff",
  title_es: "Handoff entre diseño y desarrollo: dónde se pierde el producto",
  title_en: "Design-to-development handoff: where the product gets lost",
  meta_title_es: "Handoff entre diseño y desarrollo",
  meta_title_en: "Design-to-development handoff",
  target_query_es: "handoff entre diseño y desarrollo",
  target_query_en: "design to development handoff",
  content_es:
    '<p>En el <a href="/es/como-trabajamos">diseño y desarrollo de producto digital</a> el handoff es donde se pierde el detalle.</p><h2>Proceso: dos equipos</h2><p>Una empresa de producto digital lo resuelve con un solo equipo.</p>',
  content_en:
    '<p>In <a href="/en/how-we-work">digital product design and development</a> the handoff is where detail gets lost.</p><h2>Process: two teams</h2><p>A digital product company solves it with one team.</p>',
});

const campos = (problemas) => problemas.map((p) => `${p.lang}:${p.campo}:${p.termino}`);

describe("HEAD_TERMS", () => {
  it("cada término tiene su página dueña en los dos idiomas", () => {
    const porTermino = Object.fromEntries(HEAD_TERMS.map((t) => [t.es, t]));
    expect(porTermino["empresa de producto digital"]).toMatchObject({ en: "digital product company", owner: { es: "/es", en: "/en" } });
    expect(porTermino["diseño y desarrollo de producto digital"]).toMatchObject({
      en: "digital product design and development",
      owner: { es: aboutHref("es"), en: aboutHref("en") },
    });
    expect(porTermino["desarrollo de producto digital"]).toMatchObject({
      en: "digital product development",
      owner: { es: pillarHref("C3", "es"), en: pillarHref("C3", "en") },
    });
    expect(porTermino["desarrollo de producto digital"].owner.es).toBe("/es/blog/fases-del-desarrollo-de-un-producto-digital");
    expect(porTermino["desarrollo de producto digital"].owner.en).toBe("/en/blog/phases-of-digital-product-development");
  });
});

describe("normalizarParaTerminos", () => {
  it("quita acentos, etiquetas, guiones de slug, artículos y plurales", () => {
    expect(normalizarParaTerminos("diseno-y-desarrollo-de-producto-digital")).toContain(" diseno y desarrollo de producto digital ");
    expect(normalizarParaTerminos("<p>El <strong>Desarrollo de un Producto Digital</strong></p>")).toContain(" desarrollo de producto digital ");
    expect(normalizarParaTerminos("desarrollo de productos digitales")).toContain(" desarrollo de producto digital ");
    expect(normalizarParaTerminos("digital products company")).toContain(" digital product company ");
  });
});

describe("headTermsIn (rechazo de búsquedas y temas)", () => {
  it("detecta el término exacto y el término contenido en una frase", () => {
    expect(headTermsIn("empresa de producto digital").map((t) => t.es)).toEqual(["empresa de producto digital"]);
    expect(headTermsIn("Qué hace una empresa de producto digital (y cuándo contratar una)")).toHaveLength(1);
    expect(headTermsIn("Desarrollo de producto digital: errores que encarecen el proyecto")).toHaveLength(1);
    expect(headTermsIn("cómo elegir una digital product company")).toHaveLength(1);
  });

  it("'diseño y desarrollo…' cuenta solo como el término largo, no también como el corto", () => {
    expect(headTermsIn("Diseño y desarrollo de producto digital: el proceso").map((t) => t.es)).toEqual([
      "diseño y desarrollo de producto digital",
    ]);
  });

  it("deja pasar las variantes long tail", () => {
    expect(headTermsIn("handoff entre diseño y desarrollo")).toEqual([]);
    expect(headTermsIn("discovery de producto digital")).toEqual([]);
    expect(headTermsIn("cuánto cuesta desarrollar un producto digital")).toEqual([]);
    expect(headTermsIn("diseño de producto digital: entregables")).toEqual([]);
  });
});

describe("contarMenciones", () => {
  it("no cuenta dos veces el término corto dentro del largo", () => {
    const html = "<p>Diseño y desarrollo de producto digital. Desarrollo de productos digitales. Desarrollo de un producto digital.</p>";
    const n = contarMenciones(html, "es");
    expect(n.get("diseño y desarrollo de producto digital")).toBe(1);
    expect(n.get("desarrollo de producto digital")).toBe(2);
  });
});

describe("problemasHeadTerms (validación post-generación)", () => {
  it("un borrador limpio no tiene problemas", () => {
    expect(problemasHeadTerms(limpio())).toEqual([]);
  });

  it("marca el slug que contiene un término principal", () => {
    const d = { ...limpio(), slug_es: "que-hace-una-empresa-de-producto-digital" };
    expect(campos(problemasHeadTerms(d))).toEqual(["es:slug_es:empresa de producto digital"]);
  });

  it("marca el título (H1) y el metaTitle, en los dos idiomas", () => {
    const d = {
      ...limpio(),
      title_es: "Desarrollo de producto digital sin sorpresas",
      meta_title_en: "Digital product development, step by step",
    };
    expect(campos(problemasHeadTerms(d))).toEqual([
      "es:title_es:desarrollo de producto digital",
      "en:meta_title_en:digital product development",
    ]);
  });

  it("un metaTitle descartado (null) no cuenta: se usará el título", () => {
    expect(problemasHeadTerms({ ...limpio(), meta_title_es: null })).toEqual([]);
  });

  it(`hasta ${MAX_MENCIONES_CUERPO} menciones en el cuerpo pasan; la siguiente no`, () => {
    const parrafo = "<p>Una empresa de producto digital.</p>";
    const tres = { ...limpio(), content_es: `<h2>X: y</h2>${parrafo.repeat(3)}` };
    expect(problemasHeadTerms(tres)).toEqual([]);
    const cuatro = { ...limpio(), content_es: `<h2>X: y</h2>${parrafo.repeat(4)}` };
    const [p] = problemasHeadTerms(cuatro);
    expect(p).toMatchObject({ lang: "es", campo: "content_es", termino: "empresa de producto digital", veces: 4 });
  });

  it("cuenta las variantes con artículo y en plural", () => {
    const d = {
      ...limpio(),
      content_en: "<h2>X: y</h2><p>digital product development. Digital products development. The digital product development. digital product development.</p>",
    };
    expect(campos(problemasHeadTerms(d))).toEqual(["en:content_en:digital product development"]);
  });

  it("la página dueña no se marca a sí misma (regenerar el post de fases)", () => {
    const d = {
      ...limpio(),
      slug_es: "fases-del-desarrollo-de-un-producto-digital",
      title_es: "Fases del desarrollo de un producto digital",
    };
    expect(problemasHeadTerms(d, { slugsPropios: { es: "fases-del-desarrollo-de-un-producto-digital" } })).toEqual([]);
    expect(problemasHeadTerms(d)).not.toEqual([]);
  });

  it("también vale con las traducciones tal y como las guarda la BD (aviso del admin)", () => {
    const traducciones = [
      { lang: "es", slug: "empresa-de-producto-digital-que-hace", title: "Qué hace", metaTitle: null, content: "<p>x</p>" },
      { lang: "en", slug: "what-it-does", title: "What it does", metaTitle: "What a digital product company does", content: "<p>x</p>" },
    ];
    expect(campos(problemasDeTraducciones(traducciones))).toEqual([
      "es:slug_es:empresa de producto digital",
      "en:meta_title_en:digital product company",
    ]);
  });
});

describe("metadatos de las páginas y términos principales", () => {
  const dic = { es: require("../../dictionaries/es.json"), en: require("../../dictionaries/en.json") };
  const terminos = (texto) => headTermsIn(texto).map((t) => t.es);

  it("la home solo lleva su término: empresa de producto digital", () => {
    for (const lang of ["es", "en"]) {
      expect(terminos(dic[lang].home.seo.title), lang).toEqual(["empresa de producto digital"]);
      expect(terminos(dic[lang].home.seo.description), lang).toEqual(["empresa de producto digital"]);
    }
  });

  it("Empezar de cero no compite por ninguno (desarrollo de producto digital es del post de fases)", () => {
    for (const lang of ["es", "en"]) {
      const pagina = dic[lang].situaciones.empezarDeCero;
      expect(terminos(pagina.seoTitle), lang).toEqual([]);
      expect(terminos(pagina.seoDescription), lang).toEqual([]);
      const servicio = serviceSchema({ clave: "empezarDeCero", lang, url: "https://www.room714.com/x", description: "" });
      expect(terminos(servicio.name), lang).toEqual([]);
    }
  });
});

describe("HEAD_TERMS solo en castellano (v1.3)", () => {
  const dueña = (es) => HEAD_TERMS.find((t) => t.es === es);

  it("las páginas nuevas y la landing de ERP y CRM son dueñas de sus términos", () => {
    for (const t of ["software a medida", "desarrollo de software a medida", "software a medida para empresas", "empresa de desarrollo de software"]) {
      expect(dueña(t), t).toMatchObject({ en: null, owner: { es: "/es/software-a-medida", en: null } });
    }
    for (const t of [
      "automatización de procesos con IA",
      "agentes de IA para empresas",
      "inteligencia artificial para empresas",
      "digitalización de procesos",
      "IA para empresas",
      "implementar IA en la empresa",
    ]) {
      expect(dueña(t), t).toMatchObject({ en: null, owner: { es: "/es/automatizacion-de-procesos-con-ia", en: null } });
    }
    for (const t of ["ERP a medida", "CRM a medida"]) {
      expect(dueña(t).owner.es).toBe("/es/producto-para-tu-equipo/erp-crm-a-medida");
    }
  });

  it("ningún término apunta a la landing retirada", () => {
    expect(HEAD_TERMS.every((t) => !t.owner.es.includes("incorporar-ia-empresa"))).toBe(true);
  });

  it("se detectan en castellano, con plural y artículo", () => {
    expect(headTermsIn("Cómo implementar la IA en las empresas").map((t) => t.es)).toContain("implementar IA en la empresa");
    expect(headTermsIn("Software a medida para empresas: guía").map((t) => t.es)).toEqual(["software a medida para empresas"]);
    expect(contarMenciones("<p>Un ERP a medida y un CRM a medida.</p>", "es").get("ERP a medida")).toBe(1);
  });

  it("en inglés no cuentan, y no rompen la búsqueda de los demás", () => {
    expect(contarMenciones("custom software for companies, software a medida", "en").size).toBe(0);
    expect(contarMenciones("A digital product company.", "en").get("empresa de producto digital")).toBe(1);
  });

  it("un título en castellano con uno de ellos es un problema; el cuerpo en inglés, no", () => {
    const data = { ...limpio(), title_es: "Software a medida: cuándo compensa", content_en: "<p>software a medida software a medida software a medida software a medida</p>" };
    expect(campos(problemasHeadTerms(data))).toEqual(["es:title_es:software a medida"]);
  });
});
