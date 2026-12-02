import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { META_DESCRIPTION_MAX, META_TITLE_MAX } from "@/app/lib/ai/generator";
import { PILLAR_POSTS, reservedQueriesIn } from "@/app/lib/seo/clusters";

// Los metadatos de la revisión de noviembre de 2026 (seo/dic-2026.data.json)
// cumplen las mismas reglas que los del generador, y el script que los aplica
// usa los mismos límites.
const raiz = process.cwd();
const datos = JSON.parse(fs.readFileSync(path.join(raiz, "seo", "dic-2026.data.json"), "utf8"));
const script = fs.readFileSync(path.join(raiz, "scripts", "seo-aplicar-dic-2026.mjs"), "utf8");
const largo = (s) => [...s].length;

describe("seo/dic-2026.data.json", () => {
  it("title ≤ 60 con el sufijo y meta description ≤ 155", () => {
    for (const m of datos.metadatos) {
      expect(largo(`${m.metaTitle} | Room 714`), m.slug).toBeLessThanOrEqual(60);
      expect(largo(m.metaTitle), m.slug).toBeLessThanOrEqual(META_TITLE_MAX);
      expect(largo(m.metaDescription), m.slug).toBeLessThanOrEqual(META_DESCRIPTION_MAX);
    }
  });

  it("ningún title persigue una búsqueda reservada a una página", () => {
    for (const m of datos.metadatos) expect(reservedQueriesIn(m.metaTitle, m.lang), m.slug).toEqual([]);
  });

  it("el title de discovery empieza por la búsqueda", () => {
    const en = datos.metadatos.find((m) => m.slug === "what-is-digital-product-discovery");
    expect(en.metaTitle.toLowerCase().startsWith("digital product discovery")).toBe(true);
  });

  it("solo toca posts principales que siguen siendo los de su cluster", () => {
    const pilares = new Set(Object.values(PILLAR_POSTS).flatMap((p) => [p.es, p.en]));
    for (const m of datos.metadatos) expect(pilares.has(m.slug), m.slug).toBe(true);
  });

  it("el script usa los mismos límites que el generador", () => {
    expect(script).toContain(`const META_TITLE_MAX = ${META_TITLE_MAX};`);
    expect(script).toContain(`const META_DESCRIPTION_MAX = ${META_DESCRIPTION_MAX};`);
  });
});
