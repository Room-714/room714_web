import { describe, expect, it } from "vitest";
import {
  CASOS,
  EN_SITEMAP,
  ROUTES,
  RENOMBRADAS,
  SOLO_ES,
  TODAS,
  guardasDeIdioma,
  guardasSoloEs,
  path,
  pathsOf,
} from "@/app/lib/routes.mjs";

describe("el mapa", () => {
  it("define las dos versiones de idioma de cada página", () => {
    for (const [clave, ruta] of Object.entries(TODAS)) {
      expect(ruta, clave).toHaveProperty("es");
      expect(ruta, clave).toHaveProperty("en");
    }
  });

  it("no repite ninguna ruta dentro del mismo idioma", () => {
    for (const lang of ["es", "en"]) {
      const rutas = Object.values(TODAS).map((r) => r[lang]);
      expect(new Set(rutas).size).toBe(rutas.length);
    }
  });

  it("las rutas empiezan por barra, salvo la portada", () => {
    for (const [clave, ruta] of Object.entries(TODAS)) {
      for (const lang of ["es", "en"]) {
        if (clave === "home") expect(ruta[lang]).toBe("");
        else expect(ruta[lang], `${clave}.${lang}`).toMatch(/^\//);
      }
    }
  });

  it("no lleva caracteres que haya que percent-encodear", () => {
    for (const ruta of Object.values(TODAS)) {
      for (const lang of ["es", "en"]) {
        expect(ruta[lang]).toBe(encodeURI(ruta[lang]));
      }
    }
  });

  it("los tres casos cuelgan del índice de casos en su idioma", () => {
    for (const caso of Object.values(CASOS)) {
      expect(caso.es.startsWith(`${ROUTES.casos.es}/`)).toBe(true);
      expect(caso.en.startsWith(`${ROUTES.casos.en}/`)).toBe(true);
    }
  });
});

describe("path", () => {
  it("mete el idioma delante", () => {
    expect(path("casos", "es")).toBe("/es/casos");
    expect(path("casos", "en")).toBe("/en/cases");
  });

  it("la portada es solo el idioma", () => {
    expect(path("home", "es")).toBe("/es");
  });

  it("protesta si la ruta no existe, en lugar de devolver /es/undefined", () => {
    expect(() => path("noExiste", "es")).toThrow(/desconocida/);
  });
});

describe("pathsOf", () => {
  it("da las dos rutas, que es lo que piden los hreflang", () => {
    expect(pathsOf("hablemos")).toEqual({
      es: "/es/hablemos",
      en: "/en/lets-talk",
    });
  });
});

describe("RENOMBRADAS", () => {
  it("cubre las URLs antiguas: las seis del menú viejo, el diagnóstico, la oferta y Qué hacemos", () => {
    expect(RENOMBRADAS).toHaveLength(16);
    const origenes = RENOMBRADAS.map((r) => r.de);
    // El diagnóstico automático se eliminó, pero su URL está indexada.
    expect(origenes).toContain("/es/diagnostic");
    expect(origenes).toContain("/en/diagnostic");
    for (const vieja of [
      "/es/projects",
      "/en/projects",
      "/es/about",
      "/en/about",
      "/es/contact",
      "/en/contact",
    ]) {
      expect(origenes).toContain(vieja);
    }
  });

  it("la oferta de IA y Data con «Senior» redirige a la URL nueva", () => {
    expect(RENOMBRADAS).toContainEqual({
      de: "/es/careers/especialista-senior-ia-data",
      a: "/es/careers/especialista-ia-data",
    });
    expect(RENOMBRADAS).toContainEqual({
      de: "/en/careers/senior-ai-data-specialist",
      a: "/en/careers/ai-data-specialist",
    });
  });

  it("Qué hacemos, eliminada sin redirección en septiembre, va a la portada en su idioma", () => {
    expect(RENOMBRADAS).toContainEqual({ de: "/es/que-hacemos", a: "/es" });
    expect(RENOMBRADAS).toContainEqual({ de: "/en/what-we-do", a: "/en" });
    expect(RENOMBRADAS).toContainEqual({ de: "/en/que-hacemos", a: "/en" });
    expect(RENOMBRADAS).toContainEqual({ de: "/es/what-we-do", a: "/es" });
  });

  it("ningún destino es a su vez un origen: cero cadenas de redirección", () => {
    const origenes = new Set(RENOMBRADAS.map((r) => r.de));
    for (const r of RENOMBRADAS) expect(origenes.has(r.a)).toBe(false);
  });

  it("cada redirección se queda en su idioma", () => {
    for (const r of RENOMBRADAS) {
      expect(r.a.slice(0, 3)).toBe(r.de.slice(0, 3));
    }
  });
});

describe("guardasDeIdioma", () => {
  const guardas = guardasDeIdioma();

  it("no genera guarda para las páginas que se llaman igual en los dos idiomas", () => {
    for (const g of guardas) {
      expect(g.de).not.toMatch(/\/(blog|careers|diagnostic|privacy|terms|cookies)$/);
    }
  });

  it("manda la ruta castellana bajo /en a su equivalente inglesa", () => {
    expect(guardas).toContainEqual({ de: "/en/casos", a: "/en/cases" });
    expect(guardas).toContainEqual({ de: "/es/cases", a: "/es/casos" });
  });

  it("cubre también las páginas de caso", () => {
    expect(guardas).toContainEqual({
      de: "/en/casos/saas-soporte-autogestion",
      a: "/en/cases/saas-support-self-service",
    });
  });

  it("dos filas por página con nombre distinto", () => {
    const distintas = Object.values(TODAS).filter((r) => r.es !== r.en);
    expect(guardas).toHaveLength(distintas.length * 2);
  });

  it("ninguna guarda apunta a sí misma", () => {
    for (const g of guardas) expect(g.de).not.toBe(g.a);
  });

  it("ningún destino de guarda es origen de otra: cero cadenas", () => {
    const origenes = new Set(guardas.map((g) => g.de));
    for (const g of guardas) expect(origenes.has(g.a)).toBe(false);
  });
});

describe("EN_SITEMAP", () => {
  it("solo lista claves que existen en el mapa", () => {
    for (const clave of EN_SITEMAP) expect(TODAS).toHaveProperty(clave);
  });

  it("anuncia tambien las tres paginas de caso", () => {
    for (const clave of Object.keys(CASOS)) {
      expect(EN_SITEMAP).toContain(clave);
    }
  });

  it("no repite ninguna clave", () => {
    expect(new Set(EN_SITEMAP).size).toBe(EN_SITEMAP.length);
  });

  it("incluye la portada y las cuatro situaciones", () => {
    for (const clave of [
      "home",
      "productoClientes",
      "productoEquipo",
      "iaProducto",
      "empezarDeCero",
    ]) {
      expect(EN_SITEMAP).toContain(clave);
    }
  });
});

describe("SOLO_ES", () => {
  it("la landing de IA en tu empresa solo existe en castellano", () => {
    expect(path("incorporarIa", "es")).toBe("/es/incorporar-ia-empresa");
    expect(() => path("incorporarIa", "en")).toThrow(/castellano/);
  });

  it("la landing de ERP y CRM cuelga de Producto para tu equipo, solo en castellano", () => {
    expect(path("erpCrm", "es")).toBe("/es/producto-para-tu-equipo/erp-crm-a-medida");
    expect(() => path("erpCrm", "en")).toThrow(/castellano/);
    expect(guardasSoloEs()).toContainEqual({
      de: "/en/producto-para-tu-equipo/erp-crm-a-medida",
      a: "/en",
    });
  });

  it("no choca con ninguna ruta bilingüe", () => {
    const rutasEs = new Set(Object.values(TODAS).map((r) => r.es));
    for (const ruta of Object.values(SOLO_ES)) expect(rutasEs.has(ruta)).toBe(false);
  });

  it("su versión bajo /en va a la portada inglesa, sin cadenas", () => {
    expect(guardasSoloEs()).toContainEqual({
      de: "/en/incorporar-ia-empresa",
      a: "/en",
    });
    const origenes = new Set([
      ...guardasDeIdioma().map((g) => g.de),
      ...RENOMBRADAS.map((r) => r.de),
    ]);
    expect(origenes.has("/en")).toBe(false);
  });
});
