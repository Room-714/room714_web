import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { proxy } from "../../../proxy.js";
import nextConfig from "../../../next.config.mjs";

const SITE = "https://www.room714.com";
const pedir = (ruta, idioma = "") =>
  proxy(new NextRequest(`${SITE}${ruta}`, { headers: { host: "www.room714.com", "accept-language": idioma } }));

describe("proxy: /$ y /& (marcas de React rastreadas por Google)", () => {
  it.each(["/$", "/&", "/%24", "/%26"])("%s va a la portada en un solo salto 301", async (ruta) => {
    const res = await pedir(ruta);
    expect(res.status).toBe(301);
    expect(res.headers.get("location")).toBe(`${SITE}/es`);
  });

  it("respeta el idioma del navegador, igual que /", async () => {
    const marca = await pedir("/$", "en-GB,en;q=0.9");
    const raiz = await pedir("/", "en-GB,en;q=0.9");
    expect(marca.headers.get("location")).toBe(`${SITE}/en`);
    expect(marca.headers.get("location")).toBe(raiz.headers.get("location"));
  });

  it("sin cadena: el destino ya no redirige ni en el proxy ni en next.config", async () => {
    for (const destino of ["/es", "/en"]) {
      const res = await pedir(destino);
      expect(res.headers.get("location")).toBeNull();
    }
    const origenes = new Set((await nextConfig.redirects()).filter((r) => !r.has).map((r) => r.source));
    for (const ruta of ["/$", "/&", "/es", "/en"]) expect(origenes.has(ruta)).toBe(false);
  });

  it("no toca rutas normales sin idioma", async () => {
    const res = await pedir("/blog");
    expect(res.headers.get("location")).toBe(`${SITE}/es/blog`);
  });
});
