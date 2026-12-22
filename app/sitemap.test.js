import { describe, expect, it, vi } from "vitest";

// Sin base de datos: el sitemap sale con las páginas fijas, como cuando la
// consulta de posts falla.
vi.mock("next/cache", () => ({ unstable_cache: (fn) => fn }));
vi.mock("@/app/lib/prisma", () => ({
  prisma: { $queryRaw: vi.fn().mockResolvedValue([]) },
}));

const { default: sitemap } = await import("./sitemap");

describe("sitemap", () => {
  it("anuncia Software a medida y Automatización con IA, solo con hreflang es", async () => {
    const entradas = await sitemap();
    for (const ruta of ["/es/software-a-medida", "/es/automatizacion-de-procesos-con-ia"]) {
      const e = entradas.find((x) => x.url === `https://www.room714.com${ruta}`);
      expect(e, ruta).toBeDefined();
      expect(e.alternates.languages).toEqual({ es: `https://www.room714.com${ruta}` });
    }
  });

  it("no anuncia la landing retirada ni versiones inglesas de las páginas solo en castellano", async () => {
    const urls = (await sitemap()).map((e) => e.url);
    expect(urls.some((u) => u.includes("incorporar-ia-empresa"))).toBe(false);
    expect(urls.some((u) => u.includes("/en/software-a-medida") || u.includes("/en/automatizacion"))).toBe(false);
  });
});
