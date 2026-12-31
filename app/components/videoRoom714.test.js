import { statSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { VIDEO_ROOM714 as V } from "@/app/data/videoRoom714";
import { ERP_CRM } from "@/app/data/erpCrmAMedida";
import { SOFTWARE_A_MEDIDA } from "@/app/data/softwareAMedida";
import { AUTOMATIZACION_IA } from "@/app/data/automatizacionIa";
import es from "@/app/dictionaries/es.json";

// La home pide los posts a la base de datos: aquí no hace falta ninguno.
vi.mock("@/app/lib/blog", () => ({ getAllPosts: async () => [], ordenarPorSlugs: () => [] }));
// useRouter lanza si no hay una app de Next montada.
vi.mock("next/navigation", async (original) => ({
  ...(await original()),
  useRouter: () => ({ push() {}, prefetch() {} }),
}));

const PAGINAS = {
  home: {
    cargar: () => import("@/app/[lang]/page"),
    antes: es.home.hero.title,
    despues: es.home.situaciones.title,
  },
  comoTrabajamos: {
    cargar: () => import("@/app/[lang]/como-trabajamos/page"),
    antes: es.about.hero.description,
    despues: es.about.metodo.title,
  },
  softwareAMedida: {
    cargar: () => import("@/app/[lang]/software-a-medida/page"),
    antes: SOFTWARE_A_MEDIDA.queHacemos.titulo,
    despues: SOFTWARE_A_MEDIDA.comoTrabajamos.pasos[0].titulo,
    campana: true,
  },
  automatizacionIa: {
    cargar: () => import("@/app/[lang]/automatizacion-de-procesos-con-ia/page"),
    antes: AUTOMATIZACION_IA.queHacemos.titulo,
    despues: AUTOMATIZACION_IA.ejemplos.titulo,
    campana: true,
  },
  erpCrm: {
    cargar: () => import("@/app/[lang]/producto-para-tu-equipo/erp-crm-a-medida/page"),
    antes: ERP_CRM.porQueAhora.titulo,
    despues: ERP_CRM.calculadora.titulo,
    campana: true,
  },
};

const pintar = async ({ cargar }, lang = "es") => {
  const { default: Pagina } = await cargar();
  return renderToStaticMarkup(await Pagina({ params: Promise.resolve({ lang }) }));
};
const veces = (html, texto) => html.split(texto).length - 1;
const videoObjects = (html) =>
  [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)]
    .flatMap(([, json]) => JSON.parse(json)["@graph"])
    .filter((n) => n["@type"] === "VideoObject");

describe.each(Object.entries(PAGINAS))("bloque de vídeo en %s", (clave, pagina) => {
  it("sale una vez, en su sitio, con título, texto y botón accesible", async () => {
    const html = await pintar(pagina);
    expect(veces(html, `>${V.titulo}</h2>`)).toBe(1);
    expect(veces(html, `>${V.texto}</p>`)).toBe(1);
    expect(html).toContain(`aria-label="${V.boton}"`);

    const i = html.indexOf(`>${V.titulo}</h2>`);
    // Entre el bloque anterior y el siguiente (el JSON-LD repite algún texto
    // al principio: se busca la última aparición antes y la primera después).
    expect(html.lastIndexOf(pagina.antes, i)).toBeGreaterThan(-1);
    expect(html.indexOf(pagina.despues, i)).toBeGreaterThan(i);
    expect(html.slice(html.indexOf("<main"), i)).not.toContain(pagina.despues);
  });

  it("sin pulsar no hay iframe ni nada de YouTube a lo que conectarse", async () => {
    const html = (await pintar(pagina)).replace(/<script type="application\/ld\+json">.*?<\/script>/g, "");
    expect(html).not.toContain("<iframe");
    expect(html).not.toMatch(/youtube|ytimg|googlevideo/i);
  });

  it("la portada es local y de carga diferida", async () => {
    const html = await pintar(pagina);
    const img = html.match(/<img[^>]*room714-entrevista-poster[^>]*>/)?.[0];
    expect(img).toContain('loading="lazy"');
  });

  it("el botón de la revisión solo está en las páginas de campaña, y su ancla existe", async () => {
    const html = await pintar(pagina);
    expect(veces(html, `>${V.botonRevision}</span>`)).toBe(pagina.campana ? 1 : 0);
    if (pagina.campana) {
      // Mismo destino y mismas clases que el botón principal de la cabecera.
      const enlaces = [...html.matchAll(/<a[^>]*?>/g)].map((m) => ({ tag: m[0], fin: m.index + m[0].length }));
      const clases = (tag) => tag.match(/class="([^"]*)"/)[1];
      const boton = enlaces.find(({ fin }) => html.slice(fin, fin + 200).includes(`>${V.botonRevision}</span>`));
      const principal = enlaces.find(({ tag }) => /track-placement="[a-z_]+_hero_/.test(tag));
      expect(boton.tag).toContain('href="#revision"');
      expect(clases(boton.tag)).toBe(clases(principal.tag));
      expect(veces(html, 'id="revision"')).toBe(1);
    }
  });

  it("el VideoObject solo lo lleva Cómo trabajamos", async () => {
    expect(videoObjects(await pintar(pagina))).toHaveLength(clave === "comoTrabajamos" ? 1 : 0);
  });
});

it("Cómo trabajamos: VideoObject con los datos del encargo", async () => {
  const [video] = videoObjects(await pintar(PAGINAS.comoTrabajamos));
  expect(video).toMatchObject({
    name: "Room 714 en tres minutos",
    description: V.texto,
    thumbnailUrl: "https://www.room714.com/video/room714-entrevista-poster.jpg",
    uploadDate: "2026-12-31",
    duration: "PT2M52S",
    embedUrl: "https://www.youtube-nocookie.com/embed/Sg59gY5pROo",
  });
});

it.each(["home", "comoTrabajamos"])("%s en inglés no lleva el vídeo ni su JSON-LD", async (clave) => {
  const html = await pintar(PAGINAS[clave], "en");
  expect(html).not.toContain(V.titulo);
  expect(html).not.toContain("room714-entrevista");
  expect(html).not.toContain("VideoObject");
});

it("la portada pesa menos de 120 KB", () => {
  expect(statSync(`public${V.portada}`).size).toBeLessThan(120 * 1024);
});

it.each([
  ["es", /modo de privacidad mejorada \(youtube-nocookie\.com\), que no instala cookies hasta que se reproduce/],
  ["en", /privacy-enhanced mode \(youtube-nocookie\.com\), which does not set cookies until the video plays/],
])("la política de cookies (%s) explica el reproductor de YouTube", async (lang, frase) => {
  const html = await pintar({ cargar: () => import("@/app/[lang]/(legal)/cookies/page") }, lang);
  expect(html).toMatch(frase);
  // Y lo que guarda en el navegador, solo si se pulsa.
  expect(html).toMatch(lang === "es" ? /almacenamiento local de tu navegador/ : /local storage/);
  expect(html).toMatch(lang === "es" ? /Si no pulsas el vídeo, no se carga ni se guarda nada de YouTube/ : /If you do not click the video, nothing from YouTube is loaded or stored/);
});
