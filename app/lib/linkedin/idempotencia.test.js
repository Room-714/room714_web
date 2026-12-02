import { describe, expect, it } from "vitest";
import {
  VENTANA_DIAS,
  normalizarTexto,
  normalizarPublicadas,
  postsPublicadosRecientes,
  publicacionRepetida,
} from "./idempotencia";

const VIERNES = new Date("2026-11-20T07:30:00Z");
const diasAntes = (n) => new Date(VIERNES.getTime() - n * 86_400_000);

describe("normalizarTexto", () => {
  it("ignora enlaces, UTM, mayúsculas y espacios", () => {
    const a = "El time-to-value no es una métrica de onboarding.\n\nhttps://www.room714.com/es/blog/x";
    const b = "el time-to-value  no es una métrica de onboarding. https://www.room714.com/es/blog/x?utm_source=linkedin&utm_medium=social";
    expect(normalizarTexto(a)).toBe(normalizarTexto(b));
  });
  it("texto vacío o nulo da cadena vacía", () => {
    expect(normalizarTexto(null)).toBe("");
    expect(normalizarTexto("  https://x.test  ")).toBe("");
  });
});

describe("normalizarPublicadas", () => {
  it("atribuye su canal a las tomas del calendario antiguo (la toma 2 era la de empresa)", () => {
    const [p] = normalizarPublicadas([
      { canal: null, postId: 3, texto: "t", fecha: "2026-11-19T06:31:00", variant: 2 },
    ]);
    expect(p).toMatchObject({ canal: "EMPRESA", postId: 3, texto: "t" });
    expect(p.fecha.toISOString()).toBe("2026-11-19T06:31:00.000Z");
  });
  it("la toma 1 del calendario antiguo era del perfil", () => {
    const [p] = normalizarPublicadas([
      { canal: null, postId: 3, texto: "t", fecha: "2026-11-18T07:35:00", variant: 1 },
    ]);
    expect(p.canal).toBe("PERSONAL");
  });
});

describe("publicacionRepetida", () => {
  const publicadas = [
    { canal: "EMPRESA", postId: 3, texto: "El time-to-value no es una métrica de onboarding.", fecha: diasAntes(1) },
    { canal: "PERSONAL", postId: 4, texto: "Otro texto del perfil", fecha: diasAntes(3) },
    { canal: "EMPRESA", postId: 5, texto: "Texto viejo", fecha: diasAntes(VENTANA_DIAS + 1) },
  ];

  it("mismo post de origen en el mismo canal dentro de 14 días: repetida", () => {
    expect(publicacionRepetida({ canal: "EMPRESA", postId: 3, texto: "nuevo", publicadas, ahora: VIERNES })).toMatch(/mismo post/);
  });
  it("mismo contenido aunque cambie el post de origen o el enlace: repetida", () => {
    const texto = "El time-to-value NO es una métrica de onboarding. https://www.room714.com/es/blog/y?utm_source=linkedin";
    expect(publicacionRepetida({ canal: "EMPRESA", postId: 9, texto, publicadas, ahora: VIERNES })).toMatch(/mismo texto/);
  });
  it("el otro canal no cuenta: el perfil y la empresa pueden compartir post", () => {
    expect(publicacionRepetida({ canal: "PERSONAL", postId: 3, texto: "x", publicadas, ahora: VIERNES })).toBeNull();
  });
  it("fuera de la ventana de 14 días no bloquea", () => {
    expect(publicacionRepetida({ canal: "EMPRESA", postId: 5, texto: "Texto viejo", publicadas, ahora: VIERNES })).toBeNull();
  });
  it("postsPublicadosRecientes devuelve los ids del canal dentro de la ventana", () => {
    expect([...postsPublicadosRecientes(publicadas, "EMPRESA", VIERNES)]).toEqual([3]);
  });
});
