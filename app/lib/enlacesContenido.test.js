import { describe, expect, it } from "vitest";
import { atributosEnlace, esEnlaceInterno, normalizarEnlaces } from "./enlacesContenido";

describe("esEnlaceInterno", () => {
  it("las rutas relativas y room714.com son internas", () => {
    expect(esEnlaceInterno("/es/blog/un-post")).toBe(true);
    expect(esEnlaceInterno("/es")).toBe(true);
    expect(esEnlaceInterno("https://www.room714.com/es/como-trabajamos")).toBe(true);
    expect(esEnlaceInterno("https://www.room714.com")).toBe(true);
    expect(esEnlaceInterno("https://room714.com/en/how-we-work?x=1")).toBe(true);
  });

  it("lo demás es externo, también una URL que solo empieza por room714.com", () => {
    expect(esEnlaceInterno("https://www.nngroup.com/articles/x")).toBe(false);
    expect(esEnlaceInterno("//cdn.example.com/x")).toBe(false);
    expect(esEnlaceInterno("https://www.room714.com.evil.com/x")).toBe(false);
    expect(esEnlaceInterno("mailto:hola@room714.com")).toBe(false);
  });
});

describe("atributosEnlace", () => {
  it("interno: sin target ni rel; externo: pestaña nueva sin nofollow", () => {
    expect(atributosEnlace("/es/blog/x")).toEqual({ target: null, rel: null });
    expect(atributosEnlace("https://stripe.com")).toEqual({ target: "_blank", rel: "noopener noreferrer" });
  });
});

describe("normalizarEnlaces (render del post)", () => {
  // Lo que guardaba el editor del admin: TipTap pone a todos los enlaces el
  // target y el rel por defecto de su extensión Link.
  const guardado =
    '<p>Ver <a target="_blank" rel="noopener noreferrer nofollow" class="text-red-500 underline cursor-pointer" href="/es/blog/fases-del-desarrollo-de-un-producto-digital">las fases</a> y ' +
    '<a target="_blank" rel="noopener noreferrer nofollow" href="https://www.nngroup.com/articles/ux-research/">NN/g</a>.</p>';

  it("quita target y rel del enlace interno y deja el resto de atributos", () => {
    const html = normalizarEnlaces(guardado);
    expect(html).toContain(
      '<a class="text-red-500 underline cursor-pointer" href="/es/blog/fases-del-desarrollo-de-un-producto-digital">las fases</a>',
    );
  });

  it("al externo le deja target=_blank y rel sin nofollow", () => {
    const html = normalizarEnlaces(guardado);
    expect(html).toContain('<a href="https://www.nngroup.com/articles/ux-research/" target="_blank" rel="noopener noreferrer">NN/g</a>');
    expect(html).not.toContain("nofollow");
  });

  it("un interno absoluto a room714.com tampoco abre pestaña nueva", () => {
    expect(normalizarEnlaces('<a href="https://www.room714.com/es" target="_blank" rel="nofollow">home</a>')).toBe(
      '<a href="https://www.room714.com/es">home</a>',
    );
  });

  it("un enlace del generador (sin atributos) se queda igual si es interno", () => {
    const html = '<p><a href="/es/como-trabajamos">cómo trabajamos</a></p>';
    expect(normalizarEnlaces(html)).toBe(html);
  });

  it("acepta comillas simples y no toca el texto ni otras etiquetas", () => {
    expect(normalizarEnlaces("<p><strong>x</strong> <a rel='nofollow' href='https://stripe.com'>Stripe</a></p>")).toBe(
      '<p><strong>x</strong> <a href=\'https://stripe.com\' target="_blank" rel="noopener noreferrer">Stripe</a></p>',
    );
  });

  it("sin contenido devuelve lo mismo", () => {
    expect(normalizarEnlaces(null)).toBe(null);
    expect(normalizarEnlaces("")).toBe("");
  });
});
