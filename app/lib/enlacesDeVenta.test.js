import { describe, expect, it } from "vitest";
import { enlazarPaginasDeVenta, paginaAfin } from "./enlacesDeVenta";

const SW = "/es/software-a-medida";
const ERP = "/es/producto-para-tu-equipo/erp-crm-a-medida";
const IA = "/es/automatizacion-de-procesos-con-ia";
const enlacesA = (html, href) => html.split(`href="${href}"`).length - 1;
const texto = (html, href) => html.split(`href="${href}"`)[1]?.split(">")[1].split("<")[0];

describe("enlazarPaginasDeVenta", () => {
  it.each([
    ["Un software a medida cuesta.", SW, "software a medida"],
    ["El desarrollo a medida cuesta.", SW, "desarrollo a medida"],
    ["El desarrollo de software a medida cuesta.", SW, "desarrollo de software a medida"],
    ["Cambiar de ERP cuesta.", ERP, "ERP"],
    ["Tu CRM, por ejemplo.", ERP, "CRM"],
    ["La Automatización de procesos ayuda.", IA, "Automatización de procesos"],
    ["Los agentes de IA ayudan.", IA, "agentes de IA"],
  ])("%s", (frase, href, ancla) => {
    const html = enlazarPaginasDeVenta(`<p>${frase}</p>`);
    expect(enlacesA(html, href)).toBe(1);
    expect(texto(html, href)).toBe(ancla);
  });

  it("un enlace por destino, en la primera aparición, y los tres destinos caben en un artículo", () => {
    const html = enlazarPaginasDeVenta(
      "<p>Tu CRM y tu ERP.</p><p>Más ERP, software a medida, agentes de IA y automatización de procesos.</p><p>Software a medida.</p>",
    );
    expect([SW, ERP, IA].map((h) => enlacesA(html, h))).toEqual([1, 1, 1]);
    expect(texto(html, ERP)).toBe("CRM");
    expect(texto(html, IA)).toBe("agentes de IA");
  });

  it("si el artículo ya enlaza a la página, no añade otro", () => {
    for (const href of [SW, `${SW}#calculadora`, `https://www.room714.com${SW}`]) {
      const html = `<p>Un software a medida.</p><p><a href="${href}">mira</a></p>`;
      expect(enlazarPaginasDeVenta(html)).toBe(html);
    }
  });

  it("no toca enlaces, títulos, código ni atributos: pasa a la siguiente aparición", () => {
    const html = enlazarPaginasDeVenta(
      '<h2>Tu <strong>ERP</strong></h2><p><a href="/x">el ERP <em>viejo</em></a> <code>ERP</code> <img alt="ERP"> y otro ERP.</p>',
    );
    expect(enlacesA(html, ERP)).toBe(1);
    expect(html).toContain("y otro <a ");
  });

  it("solo palabras enteras", () => {
    const html = "<p>ERPNext, crm, agentes de IAM y software a medidas.</p>";
    expect(enlazarPaginasDeVenta(html)).toBe(html);
  });

  it("sin contenido, lo devuelve igual", () => {
    expect(enlazarPaginasDeVenta(null)).toBeNull();
    expect(enlazarPaginasDeVenta("")).toBe("");
  });
});

describe("paginaAfin", () => {
  it("ERP y CRM si el artículo los menciona, aunque hable también de IA", () => {
    expect(paginaAfin({ title: "IA", content: "<p>IA, IA, IA y un CRM.</p>" })).toBe("erpCrm");
  });

  it("automatización si habla de IA, agentes o procesos: en el título o varias veces", () => {
    expect(paginaAfin({ title: "IA en producción", content: "<p>Texto.</p>" })).toBe("automatizacionIa");
    expect(paginaAfin({ title: "Otra cosa", content: "<p>Un proceso, otro proceso y un agente.</p>" })).toBe("automatizacionIa");
  });

  it("software a medida en el resto, también si «proceso» sale de pasada", () => {
    expect(paginaAfin({ title: "Sistemas de diseño", content: "<p>El proceso de diseño.</p>" })).toBe("softwareAMedida");
    expect(paginaAfin({ title: "Monorepos", content: null })).toBe("softwareAMedida");
  });

  it("no cuenta lo que hay dentro de las etiquetas", () => {
    expect(paginaAfin({ title: "x", content: '<p><a href="/es/ERP" title="CRM">y</a></p>' })).toBe("softwareAMedida");
  });
});
