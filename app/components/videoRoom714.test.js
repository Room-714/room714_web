import { statSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { VIDEO_ROOM714 as V } from "@/app/data/videoRoom714";
import { SOFTWARE_A_MEDIDA } from "@/app/data/softwareAMedida";
import { AUTOMATIZACION_IA } from "@/app/data/automatizacionIa";
import { ERP_CRM } from "@/app/data/erpCrmAMedida";
import es from "@/app/dictionaries/es.json";

// La home pide los posts a la base de datos: aquí no hace falta ninguno.
vi.mock("@/app/lib/blog", () => ({ getAllPosts: async () => [], ordenarPorSlugs: () => [] }));
// useRouter lanza si no hay una app de Next montada.
vi.mock("next/navigation", async (original) => ({
  ...(await original()),
  useRouter: () => ({ push() {}, prefetch() {} }),
}));

const pintar = async (cargar, lang = "es") => {
  const { default: Pagina } = await cargar();
  return renderToStaticMarkup(await Pagina({ params: Promise.resolve({ lang }) }));
};
const nodos = (html, tipo) =>
  [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)]
    .flatMap(([, json]) => JSON.parse(json)["@graph"])
    .filter((n) => n["@type"] === tipo);

const nosotros = () => import("@/app/[lang]/como-trabajamos/page");

// La primera carga compila la página y todo lo que importa: fuera del tiempo de los tests.
beforeAll(() => nosotros(), 30_000);

describe("el vídeo en Nosotros", () => {
  it("sale una vez, en «Quién está detrás», debajo de la biografía y de LinkedIn", async () => {
    const html = await pintar(nosotros);
    expect(html.split(`aria-label="${V.boton}"`).length - 1).toBe(1);
    const i = html.indexOf(`aria-label="${V.boton}"`);
    expect(html.indexOf(es.about.quien.bio)).toBeLessThan(i);
    expect(html.indexOf('alt="LinkedIn"')).toBeLessThan(i);
    expect(html.indexOf(es.about.rules.title_line1)).toBeGreaterThan(i);
    // Sin título propio.
    expect(html).not.toContain(`>${V.titulo}</h2>`);
  });

  it("sin pulsar no hay iframe ni nada de YouTube, y la portada es local y diferida", async () => {
    const html = (await pintar(nosotros)).replace(/<script type="application\/ld\+json">.*?<\/script>/g, "");
    expect(html).not.toContain("<iframe");
    expect(html).not.toMatch(/youtube|ytimg|googlevideo/i);
    expect(html.match(/<img[^>]*room714-entrevista-poster[^>]*>/)?.[0]).toContain('loading="lazy"');
  });

  it("VideoObject con los datos del vídeo", async () => {
    const [video, ...otros] = nodos(await pintar(nosotros), "VideoObject");
    expect(otros).toEqual([]);
    expect(video).toMatchObject({
      name: "Room 714 en tres minutos",
      description: V.texto,
      thumbnailUrl: "https://www.room714.com/video/room714-entrevista-poster.jpg",
      uploadDate: "2026-12-31",
      duration: "PT2M52S",
      embedUrl: "https://www.youtube-nocookie.com/embed/Sg59gY5pROo",
    });
  });

  it("en inglés no está", async () => {
    const html = await pintar(nosotros, "en");
    expect(html).not.toContain("room714-entrevista");
    expect(html).not.toContain("VideoObject");
  });

  it("la portada pesa menos de 120 KB", () => {
    expect(statSync(`public${V.portada}`).size).toBeLessThan(120 * 1024);
  });
});

const OTRAS = {
  home: () => import("@/app/[lang]/page"),
  softwareAMedida: () => import("@/app/[lang]/software-a-medida/page"),
  automatizacionIa: () => import("@/app/[lang]/automatizacion-de-procesos-con-ia/page"),
  erpCrm: () => import("@/app/[lang]/producto-para-tu-equipo/erp-crm-a-medida/page"),
};
it.each(Object.entries(OTRAS))("%s no lleva el vídeo ni su JSON-LD", async (_, cargar) => {
  const html = await pintar(cargar);
  expect(html).not.toContain("room714-entrevista");
  expect(html).not.toContain("VideoObject");
});

it.each([
  ["softwareAMedida", SOFTWARE_A_MEDIDA.faq.items],
  ["automatizacionIa", AUTOMATIZACION_IA.faq.items],
  ["erpCrm", ERP_CRM.faq.items],
])("%s emite un FAQPage con las preguntas que pinta", async (clave, items) => {
  const html = await pintar(OTRAS[clave]);
  const [faq, ...otros] = nodos(html, "FAQPage");
  expect(otros).toEqual([]);
  expect(faq.mainEntity.map((q) => [q.name, q.acceptedAnswer.text])).toEqual(items.map(({ q, a }) => [q, a]));
  for (const { q } of items) expect(html).toContain(`>${q}<`);
});

it("Nosotros: H1 de una frase, sin «Lo que no hacemos», y FAQPage con sus preguntas", async () => {
  const html = await pintar(nosotros);
  expect(html.match(/<h1[^>]*>(.*?)<\/h1>/)[1]).toBe('<span class="block">Somos un estudio de producto digital</span>');
  expect(html).not.toContain("Lo que no hacemos");
  const [faq] = nodos(html, "FAQPage");
  expect(faq.mainEntity.map((q) => q.name)).toEqual(es.about.faq.items.map(({ q }) => q));
});

it.each([
  ["es", /modo de privacidad mejorada \(youtube-nocookie\.com\), que no instala cookies hasta que se reproduce/],
  ["en", /privacy-enhanced mode \(youtube-nocookie\.com\), which does not set cookies until the video plays/],
])("la política de cookies (%s) explica el reproductor de YouTube", async (lang, frase) => {
  const html = await pintar(() => import("@/app/[lang]/(legal)/cookies/page"), lang);
  expect(html).toMatch(frase);
  // Y lo que guarda en el navegador, solo si se pulsa.
  expect(html).toMatch(lang === "es" ? /almacenamiento local de tu navegador/ : /local storage/);
});
