import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { SERVICIOS } from "./servicios";
import { CALCULADORA } from "@/app/lib/calculadoraErp";
import { SOLO_ES, path } from "@/app/lib/routes.mjs";

// Las tres páginas de venta y los sitios desde los que se enlazan: menú, pie,
// portada y cierre de los artículos.

const ruta = vi.hoisted(() => ({ lang: "es" }));
vi.mock("next/navigation", async (original) => ({
  ...(await original()),
  useParams: () => ({ lang: ruta.lang }),
  usePathname: () => `/${ruta.lang}`,
}));
vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => undefined }) }));
vi.mock("next/font/google", () => {
  const fuente = () => ({ variable: "f" });
  return { Gantari: fuente, Montserrat_Alternates: fuente, Mynerve: fuente };
});
vi.mock("@/app/components/BreadcrumbSchema", () => ({ default: () => null }));
vi.mock("@/app/components/CookieBanner", () => ({ default: () => null }));
vi.mock("@/app/lib/blog", async (original) => ({ ...(await original()), getAllPosts: async () => [] }));

const pintar = async (modulo, lang = "es") => {
  ruta.lang = lang;
  const { default: Pagina } = await modulo();
  return renderToStaticMarkup(await Pagina({ params: Promise.resolve({ lang }) }));
};
const PAGINAS = {
  softwareAMedida: () => import("@/app/[lang]/software-a-medida/page"),
  automatizacionIa: () => import("@/app/[lang]/automatizacion-de-procesos-con-ia/page"),
  erpCrm: () => import("@/app/[lang]/producto-para-tu-equipo/erp-crm-a-medida/page"),
};
const sinEtiquetas = (html) => html.split(/<[^>]+>/).join(" ").replace(/\s+/g, " ").trim();
const enlaces = (html, clave) => html.split(`href="${path(clave, "es")}"`).length - 1;
const h2 = (html) => [...html.matchAll(/<h2[^>]*>(.*?)<\/h2>/g)].map((m) => sinEtiquetas(m[1]));

const TITULARES = {
  softwareAMedida: [
    "Por qué el software estándar no encaja en tu empresa",
    "Cómo es un desarrollo de software a medida, paso a paso",
    "¿Cuánto cuesta un software a medida?",
    "Software a medida o SaaS: cuándo compensa cada uno",
    "Qué software a medida desarrollamos",
  ],
  automatizacionIa: [
    "Qué procesos se pueden automatizar con IA",
    "Qué es un agente de IA y qué hace en una empresa",
    "Automatización con IA o RPA: en qué se diferencian",
    "Cuánto cuesta automatizar un proceso con IA",
  ],
  erpCrm: [
    "ERP a medida: cuándo compensa frente a un ERP estándar",
    "CRM a medida: cuándo se te queda corto el CRM estándar",
  ],
};

describe.each(Object.keys(PAGINAS))("página de venta %s", (clave) => {
  it("al menos 1.300 palabras propias: sin menú, vídeo, calculadora ni formulario", async () => {
    const main = (await pintar(PAGINAS[clave])).match(/<main[\s\S]*<\/main>/)[0];
    const propias = main
      .split(/(?=<section)/)
      .filter((s) => !s.includes("calc-personas") && !s.includes("youtube"))
      .join(" ");
    expect(sinEtiquetas(propias).split(" ").length).toBeGreaterThanOrEqual(1300);
  });

  it("los titulares del encargo", async () => {
    expect(h2(await pintar(PAGINAS[clave]))).toEqual(expect.arrayContaining(TITULARES[clave]));
  });

  it("enlaza en el texto a las otras dos", async () => {
    const main = (await pintar(PAGINAS[clave])).match(/<main[\s\S]*<\/main>/)[0];
    for (const otra of Object.keys(SOLO_ES).filter((k) => k !== clave)) expect(enlaces(main, otra), otra).toBeGreaterThan(0);
  });

  it("FAQPage con las mismas preguntas que se ven, y las tres nuevas", async () => {
    const html = await pintar(PAGINAS[clave]);
    const grafo = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1])["@graph"];
    const marcadas = grafo.find((n) => n["@type"] === "FAQPage").mainEntity.map((q) => q.name);
    const visibles = [...html.matchAll(/<summary[^>]*>(.*?)<span/g)].map((m) => m[1]).filter(Boolean); // sin «Ver supuestos»
    expect(marcadas).toEqual(visibles);
    expect(marcadas).toEqual(expect.arrayContaining(["¿Cuánto tarda?", "¿De quién es el código?", "¿Se integra con lo que ya tengo?"]));
  });
});

describe("Software a medida", () => {
  it("«café para todos» sigue en el texto y los supuestos son los de la calculadora", async () => {
    const texto = sinEtiquetas(await pintar(PAGINAS.softwareAMedida));
    expect(texto).toContain("café para todos");
    const { erpPrecio, subidaPrecios } = CALCULADORA.supuestos;
    for (const s of [erpPrecio, subidaPrecios]) expect(texto).toContain(`${s.etiqueta}: ${s.valor} ${s.unidad}. ${s.explicacion}`);
  });
});

describe("enlaces desde el resto del sitio", () => {
  const home = () => import("@/app/[lang]/page");
  const layout = async (lang) => {
    const { default: Layout } = await import("@/app/[lang]/layout");
    return renderToStaticMarkup(await Layout({ children: null, params: Promise.resolve({ lang }) }));
  };

  it("una entrada por página de venta", () => {
    expect(SERVICIOS.map((s) => s.clave).sort()).toEqual(Object.keys(SOLO_ES).sort());
  });

  it("portada: menú y tarjeta con el texto de enlace del encargo", async () => {
    const html = await pintar(home);
    expect(h2(html)).toContain("Servicios");
    for (const [clave, texto] of [
      ["softwareAMedida", "Software a medida para empresas"],
      ["automatizacionIa", "Automatización de procesos con IA"],
      ["erpCrm", "ERP y CRM a medida"],
    ]) {
      expect(enlaces(html, clave), clave).toBe(2);
      const tarjeta = html.split(`home_servicios_${clave}"`)[1];
      expect(tarjeta.slice(tarjeta.indexOf(">") + 1).startsWith(`${texto}</a>`)).toBe(true);
    }
  });

  it("pie: los tres enlaces en todas las páginas en castellano", async () => {
    const html = await layout("es");
    for (const clave of Object.keys(SOLO_ES)) expect(enlaces(html, clave), clave).toBe(1);
  });

  it("en inglés no hay rastro de Servicios", async () => {
    for (const html of [await pintar(home, "en"), await layout("en")]) {
      expect(html).not.toContain("Servicios");
      for (const clave of Object.keys(SOLO_ES)) expect(enlaces(html, clave)).toBe(0);
    }
  });

  it("cierre de los artículos: el mensaje y un enlace a la página que toca", async () => {
    const { default: CierreArticulo } = await import("@/app/components/CierreArticulo");
    for (const clave of Object.keys(SOLO_ES)) {
      const html = renderToStaticMarkup(CierreArticulo({ clave }));
      expect(sinEtiquetas(html)).toContain("¿Lo vemos en tu empresa? Revisión gratuita de 45 minutos");
      expect(html.match(/href="[^"]+"/g)).toEqual([`href="${path(clave, "es")}"`]);
    }
  });
});
