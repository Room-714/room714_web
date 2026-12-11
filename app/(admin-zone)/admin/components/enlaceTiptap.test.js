import { describe, expect, it } from "vitest";
import { getSchema } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
import { EnlaceRoom714 } from "./enlaceTiptap";

// toDOM devuelve la especificación de la etiqueta (["a", atributos, 0]) sin
// necesitar un DOM: es lo que el editor escribe en getHTML().
const schema = getSchema([StarterKit.configure({ link: false }), EnlaceRoom714]);
const atributos = (attrs) => schema.marks.link.spec.toDOM(schema.marks.link.create(attrs))[1];

describe("EnlaceRoom714 (extensión Link del editor)", () => {
  it("enlace interno: sin target ni rel, aunque el HTML guardado los trajera", () => {
    const a = atributos({ href: "/es/blog/un-post", target: "_blank", rel: "noopener noreferrer nofollow" });
    expect(a.href).toBe("/es/blog/un-post");
    expect(a.target ?? null).toBeNull();
    expect(a.rel ?? null).toBeNull();
  });

  it("enlace interno absoluto a room714.com: igual", () => {
    const a = atributos({ href: "https://www.room714.com/es/como-trabajamos" });
    expect(a.target ?? null).toBeNull();
    expect(a.rel ?? null).toBeNull();
  });

  it("enlace externo: pestaña nueva y rel sin nofollow", () => {
    const a = atributos({ href: "https://stripe.com", rel: "noopener noreferrer nofollow" });
    expect(a.target).toBe("_blank");
    expect(a.rel).toBe("noopener noreferrer");
  });
});
