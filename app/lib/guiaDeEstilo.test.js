import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import en from "@/app/dictionaries/en.json";
import es from "@/app/dictionaries/es.json";

// Vigila docs/guia-de-estilo.md: los estilos tipográficos son las clases t-*
// de app/globals.css y ningún componente público escribe los suyos.

vi.mock("@/app/lib/blog", async (original) => ({
  ...(await original()),
  getAllPosts: async () => [],
  ordenarPorSlugs: () => [],
}));
vi.mock("next/navigation", async (original) => ({
  ...(await original()),
  useSearchParams: () => new URLSearchParams(),
  useRouter: () => ({ push() {}, prefetch() {} }),
}));

const ficheros = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const ruta = join(dir, e.name).replaceAll("\\", "/");
    return e.isDirectory() ? ficheros(ruta) : [ruta];
  });
const PUBLICOS = [...ficheros("app/[lang]"), ...ficheros("app/components")]
  .filter((f) => f.endsWith(".js") && !f.endsWith(".test.js"))
  .map((f) => [f, readFileSync(f, "utf8").replace(/\{?\/\*[\s\S]*?\*\/\}?|^\s*\/\/.*$/gm, "")]);
const css = readFileSync("app/globals.css", "utf8");

/** Los trozos de los ficheros públicos que cumplen un patrón. */
const usos = (patron, salvo = []) =>
  PUBLICOS.filter(([f]) => !salvo.includes(f)).flatMap(([f, codigo]) =>
    [...codigo.matchAll(patron)].map((m) => `${f}: ${m[0].trim()}`),
  );

describe("sin estilos sueltos en los componentes públicos", () => {
  it("ningún tamaño que no sea de la escala", () => {
    expect(usos(/(?<![\w-])text-(xs|sm|base|lg|[2-9]?xl|\[[\d.]+(px|rem|em)\])(?![\w-])/g)).toEqual([]);
  });

  it("solo pesos 400 y 700, y sin familias fuera de la guía", () => {
    expect(
      usos(/(?<![\w-])font-(thin|extralight|light|medium|semibold|extrabold|black|mono|serif|hand)(?![\w-])/g),
    ).toEqual([]);
  });

  it("la manuscrita nunca va en negrita ni en un título", () => {
    expect(usos(/<h[1-6][^>]*t-acento/g)).toEqual([]);
    expect(usos(/["`][^"`]*t-acento[^"`]*font-bold[^"`]*["`]/g)).toEqual([]);
  });

  it("a la derecha, solo el bloque de vídeo y el de Diseño y desarrollo", () => {
    expect(
      usos(/(?<![\w-])text-right(?![\w-])/g, [
        "app/components/BloqueVideo.js",
        "app/[lang]/_vistas/como-trabajamos.js",
      ]),
    ).toEqual([]);
  });

  it("centrado, solo dentro de controles", () => {
    expect(
      usos(/(?<![\w-])text-center(?![\w-])/g, [
        "app/components/CareersWizard.js",
        "app/components/ShareButton.js",
      ]),
    ).toEqual([]);
  });
});

describe("la escala", () => {
  // [clase, móvil, escritorio], en px
  it.each([
    ["h1", 36, 60],
    ["h2", 30, 48],
    ["h3", 24, 30],
    ["h4", 20, 24],
    ["destacado", 24, 30],
    ["entradilla", 20, 24],
    ["texto", 16, 18],
    ["pequeno", 14, 16],
    ["legal", 12, 14],
    ["acento", 28, 36],
    ["acento-sm", 20, 24],
  ])("%s: %i en móvil y %i en escritorio", (nombre, movil, escritorio) => {
    const valores = [...css.matchAll(new RegExp(`--text-${nombre}: ([\\d.]+)rem;`, "g"))].map((m) => m[1] * 16);
    expect(valores).toEqual([movil, escritorio]);
    expect(css).toMatch(new RegExp(`\\.t-${nombre}\\b`));
  });
});

const PAGINAS = {
  home: "page",
  comoTrabajamos: "_vistas/como-trabajamos",
  casos: "_vistas/casos",
  hablemos: "_vistas/hablemos",
  empleo: "careers/page",
  blog: "blog/page",
  cookies: "(legal)/cookies/page",
  privacidad: "(legal)/privacy/page",
  terminos: "(legal)/terms/page",
  productoClientes: "producto-para-tus-clientes/page",
  productoEquipo: "producto-para-tu-equipo/page",
  iaProducto: "ia-en-el-producto/page",
  empezarDeCero: "empezar-de-cero/page",
  casoSaas: "casos/saas-soporte-autogestion/page",
  casoActivacion: "casos/activacion-modelo-canonico/page",
  casoEcommerce: "casos/ia-ecommerce-sin-tocar-la-tienda/page",
  oferta: "careers/especialista-ia-data/page",
};
const SOLO_ES = {
  software: "software-a-medida/page",
  automatizacion: "automatizacion-de-procesos-con-ia/page",
  erpCrm: "producto-para-tu-equipo/erp-crm-a-medida/page",
};
const modulos = import.meta.glob(["../\\[lang\\]/**/*.js"]);
const casos = [
  ...Object.entries({ ...PAGINAS, ...SOLO_ES }).map(([k, r]) => [k, "es", r]),
  ...Object.entries(PAGINAS).map(([k, r]) => [k, "en", r]),
];

describe.each(casos)("%s (%s)", (_, lang, ruta) => {
  const pintar = async () => {
    const { default: Pagina } = await modulos[`../[lang]/${ruta}.js`]();
    return renderToStaticMarkup(await Pagina({ params: Promise.resolve({ lang }) }));
  };

  it("un solo H1, jerarquía sin saltos y cada título con su estilo", async () => {
    const titulos = [...(await pintar()).matchAll(/<h([1-6])([^>]*)>/g)].map(([, n, attrs]) => ({
      nivel: +n,
      estilo: +(attrs.match(/\bt-h([1-4])\b/)?.[1] ?? 0),
    }));
    expect(titulos.filter((t) => t.nivel === 1)).toEqual([{ nivel: 1, estilo: 1 }]);
    expect(titulos[0].nivel).toBe(1);
    titulos.forEach((t, i) => {
      if (i) expect(t.nivel - titulos[i - 1].nivel).toBeLessThanOrEqual(1);
      // Nunca un título más grande de lo que dice su etiqueta.
      expect(t.estilo).toBeGreaterThanOrEqual(t.nivel);
    });
  });

  it("los acentos manuscritos: 8 palabras como mucho y uno por sección", async () => {
    for (const seccion of (await pintar()).split(/<\/?section/)) {
      const acentos = [...seccion.matchAll(/class="[^"]*\bt-acento[^"]*"[^>]*>(.*?)<\/(?:p|span|a)>/g)].map((m) =>
        m[1].split(/<[^>]+>/).join("").trim(),
      );
      expect(acentos.length, acentos.join(" / ")).toBeLessThanOrEqual(1);
      for (const a of acentos) expect(a.split(/\s+/).length, a).toBeLessThanOrEqual(8);
    }
  });
});

describe("Cómo trabajamos", () => {
  it("el H1 es la frase del estudio, en los dos idiomas", () => {
    expect(es.about.hero.title).toBe("Somos un estudio de producto digital");
    expect(en.about.hero.title).toBe("We are a digital product studio");
  });

  it("ya no tiene «Lo que no hacemos»", () => {
    expect(es.about).not.toHaveProperty("noHacemos");
    expect(en.about).not.toHaveProperty("noHacemos");
  });
});
