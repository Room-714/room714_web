import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("./anthropic", () => ({ getAnthropicClient: vi.fn(), MODEL: "claude-test-model" }));
vi.mock("@/app/lib/prisma", () => ({ prisma: {} }));

import { getAnthropicClient } from "./anthropic";
import { buildHeadTermsBlock, buildSeoBlock, generatePostDraft, validateGenerated } from "./generator";

// Un post que pasa validateGenerated. `cambios` lo estropea a propósito.
const post = (cambios = {}) => ({
  title_es: "Handoff entre diseño y desarrollo: dónde se pierde el producto",
  title_en: "Design-to-development handoff: where the product gets lost",
  slug_es: "handoff-entre-diseno-y-desarrollo",
  slug_en: "design-to-development-handoff",
  tags_es: ["handoff"],
  tags_en: ["handoff"],
  content_es: "<p>Apertura.</p><h2>Proceso: dos equipos</h2><p>Cuerpo.</p><h2>Cierre: qué hacer</h2><p>Cierre.</p>",
  content_en: "<p>Opening.</p><h2>Process: two teams</h2><p>Body.</p><h2>Closing: what to do</h2><p>Closing.</p>",
  image_query: "team handoff",
  meta_description_es: "Dónde se pierde el detalle entre diseño y desarrollo y cómo evitarlo sin añadir reuniones ni documentos que nadie lee.",
  meta_description_en: "Where detail gets lost between design and development, and how to avoid it without more meetings or unread documents.",
  cluster: "C2",
  target_query_es: "handoff entre diseño y desarrollo",
  target_query_en: "design to development handoff",
  meta_title_es: "Handoff entre diseño y desarrollo",
  meta_title_en: "Design-to-development handoff",
  ...cambios,
});

// Cada llamada al modelo devuelve el siguiente post de la lista.
function clienteQueDevuelve(posts) {
  const stream = vi.fn(() => ({
    finalMessage: async () => ({
      stop_reason: "tool_use",
      content: [{ type: "tool_use", input: posts[stream.mock.calls.length - 1] }],
      usage: { input_tokens: 1, output_tokens: 1 },
    }),
  }));
  return { messages: { stream, create: vi.fn() } };
}

const args = { category: "UX", trending: [], recentPosts: [], publishedCorpus: [], cluster: "C2" };

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
});

describe("generatePostDraft — términos principales (validación post-generación)", () => {
  it("un post limpio sale a la primera y sin marca de borrador", async () => {
    const cliente = clienteQueDevuelve([post()]);
    getAnthropicClient.mockReturnValue(cliente);
    const draft = await generatePostDraft(args);
    expect(cliente.messages.stream).toHaveBeenCalledTimes(1);
    expect(draft.seo.borrador).toBeUndefined();
  });

  it("si el slug lleva un término principal, regenera con el aviso y se queda el limpio", async () => {
    const cliente = clienteQueDevuelve([post({ slug_es: "que-hace-una-empresa-de-producto-digital" }), post()]);
    getAnthropicClient.mockReturnValue(cliente);
    const draft = await generatePostDraft(args);
    expect(cliente.messages.stream).toHaveBeenCalledTimes(2);
    const segundoPrompt = cliente.messages.stream.mock.calls[1][0].messages[0].content;
    expect(segundoPrompt).toContain("AVISO DEL INTENTO ANTERIOR");
    expect(segundoPrompt).toContain('slug_es contiene "empresa de producto digital"');
    expect(draft.slug_es).toBe("handoff-entre-diseno-y-desarrollo");
    expect(draft.seo.borrador).toBeUndefined();
  });

  it("si tras regenerar sigue incumpliendo, lo devuelve marcado como borrador con el aviso", async () => {
    const malo = post({ meta_title_en: "Digital product development, done right" });
    const cliente = clienteQueDevuelve([malo, { ...malo }]);
    getAnthropicClient.mockReturnValue(cliente);
    const draft = await generatePostDraft(args);
    expect(cliente.messages.stream).toHaveBeenCalledTimes(2);
    expect(draft.seo.borrador).toBe(true);
    expect(draft.seo.headTerms).toEqual([expect.objectContaining({ lang: "en", campo: "meta_title_en" })]);
    expect(draft.seo.warnings).toContain("se guarda como borrador: no se publica hasta que alguien lo revise");
  });

  it("también marca un cuerpo que repite un término más de 3 veces", async () => {
    const repetido = "<p>Una empresa de producto digital.</p>".repeat(4);
    const malo = post({ content_es: `<p>Apertura.</p><h2>Proceso: dos equipos</h2>${repetido}<h2>Cierre: y</h2><p>Fin.</p>` });
    getAnthropicClient.mockReturnValue(clienteQueDevuelve([malo, { ...malo }]));
    const draft = await generatePostDraft(args);
    expect(draft.seo.borrador).toBe(true);
    expect(draft.seo.headTerms[0]).toMatchObject({ campo: "content_es", veces: 4 });
  });
});

describe("enlaces a las páginas dueñas", () => {
  it("validateGenerated conserva el enlace de la primera mención a la home y al post de fases", () => {
    const data = validateGenerated(
      post({
        content_es:
          '<p>Una <a href="/es">empresa de producto digital</a> y el <a href="/es/blog/fases-del-desarrollo-de-un-producto-digital">desarrollo de producto digital</a>.</p><h2>X: y</h2><p>z</p>',
      }),
      { category: "UX", cluster: "C2" },
    );
    expect(data.content_es).toContain('<a href="/es">empresa de producto digital</a>');
    expect(data.content_es).toContain('href="/es/blog/fases-del-desarrollo-de-un-producto-digital"');
  });

  it("avisa (sin bloquear) de una mención sin enlace a su dueña", () => {
    const data = validateGenerated(post({ content_es: "<p>Una empresa de producto digital.</p><h2>X: y</h2><p>z</p>" }), {
      category: "UX",
      cluster: "C2",
    });
    expect(data.seo.warnings).toContain('es: el cuerpo menciona "empresa de producto digital" sin enlazar a /es');
  });
});

describe("prompt", () => {
  it("lista cada término con su página dueña y el límite de menciones", () => {
    const bloque = buildHeadTermsBlock();
    expect(bloque).toContain('ES "empresa de producto digital" → `/es`');
    expect(bloque).toContain('ES "diseño y desarrollo de producto digital" → `/es/como-trabajamos`');
    expect(bloque).toContain('EN "digital product development" → `/en/blog/phases-of-digital-product-development`');
    expect(bloque).toContain("como máximo 2 veces");
    expect(bloque).toContain("handoff entre diseño y desarrollo");
  });

  it("el bloque SEO incluye los términos y prohíbe inventar casos de cliente", () => {
    const seo = buildSeoBlock("UX", { cluster: "C2" });
    expect(seo).toContain("TÉRMINOS PRINCIPALES");
    expect(seo).toContain("No inventes casos de cliente");
    expect(seo).toContain("Casos aprobados");
  });
});
