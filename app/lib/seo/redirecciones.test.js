import { describe, expect, it } from "vitest";
import nextConfig from "../../../next.config.mjs";
import { TODAS, IDIOMAS } from "@/app/lib/routes.mjs";

// La lista completa que sirve Next (next.config.mjs), no cada fuente por
// separado: una cadena puede formarse entre dos fuentes distintas.
const redirecciones = await nextConfig.redirects();
// Solo las de ruta fija del propio dominio (las de host y comodines aparte).
const fijas = redirecciones.filter((r) => !r.has && !r.source.includes(":"));

describe("redirecciones de next.config.mjs", () => {
  it("todas son 301", () => {
    for (const r of redirecciones) expect(r.statusCode).toBe(301);
  });

  it("no repiten origen", () => {
    const origenes = fijas.map((r) => r.source);
    expect(new Set(origenes).size).toBe(origenes.length);
  });

  it("ningún destino es a su vez un origen: sin cadenas ni bucles", () => {
    const origenes = new Set(fijas.map((r) => r.source));
    for (const r of fijas) {
      expect(r.destination, `${r.source} → ${r.destination}`).not.toBe(r.source);
      expect(origenes.has(r.destination), `${r.source} → ${r.destination} encadena`).toBe(false);
    }
  });

  it("ningún origen tapa una página que existe", () => {
    const paginas = new Set(
      Object.values(TODAS).flatMap((ruta) => IDIOMAS.map((lang) => `/${lang}${ruta[lang]}`)),
    );
    for (const r of fijas) expect(paginas.has(r.source), r.source).toBe(false);
  });

  it("incluye las 301 de la revisión SEO de noviembre de 2026", () => {
    const mapa = new Map(fijas.map((r) => [r.source, r.destination]));
    expect(mapa.get("/es/que-hacemos")).toBe("/es");
    expect(mapa.get("/en/what-we-do")).toBe("/en");
    expect(mapa.get("/en/blog/user-research-dies-when-it-becomes-a-deliverable")).toBe(
      "/en/blog/user-research-the-asset-that-dies-the-moment-it-becomes-a-deliverable",
    );
  });
});
