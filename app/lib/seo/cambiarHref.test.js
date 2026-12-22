import { describe, expect, it } from "vitest";
import { cambiarHref } from "./cambiarHref.mjs";

const DE = "/es/incorporar-ia-empresa";
const A = "/es/automatizacion-de-procesos-con-ia";

describe("cambiarHref", () => {
  it("cambia solo el href y deja el texto del enlace", () => {
    const html = '<p>Hay que <a href="/es/incorporar-ia-empresa">incorporar la IA con orden</a>: no va de prohibir.</p>';
    const { contenido, cambios } = cambiarHref(html, { de: DE, a: A });
    expect(cambios).toBe(1);
    expect(contenido).toBe(
      '<p>Hay que <a href="/es/automatizacion-de-procesos-con-ia">incorporar la IA con orden</a>: no va de prohibir.</p>',
    );
  });

  it("reconoce la URL absoluta, la barra final, comillas simples y conserva el ancla", () => {
    const html =
      `<a href="https://www.room714.com/es/incorporar-ia-empresa/">a</a>` +
      `<a href='/es/incorporar-ia-empresa#hablemos' class="x">b</a>`;
    const { contenido, cambios } = cambiarHref(html, { de: DE, a: A });
    expect(cambios).toBe(2);
    expect(contenido).toBe(`<a href="${A}">a</a><a href='${A}#hablemos' class="x">b</a>`);
  });

  it("no toca rutas que solo empiezan igual ni menciones fuera del href", () => {
    const html = '<a href="/es/incorporar-ia-empresa-otra">x</a> /es/incorporar-ia-empresa';
    expect(cambiarHref(html, { de: DE, a: A })).toEqual({ contenido: html, cambios: 0 });
  });

  it("es idempotente", () => {
    const una = cambiarHref(`<a href="${DE}">x</a>`, { de: DE, a: A }).contenido;
    expect(cambiarHref(una, { de: DE, a: A })).toEqual({ contenido: una, cambios: 0 });
  });
});
