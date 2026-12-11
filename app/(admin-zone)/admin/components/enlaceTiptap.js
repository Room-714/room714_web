import Link from "@tiptap/extension-link";
import { atributosEnlace } from "@/app/lib/enlacesContenido";

/**
 * La extensión Link del editor del admin. La de TipTap pone a TODOS los
 * enlaces target="_blank" y rel="noopener noreferrer nofollow", también a los
 * internos, y el editor lo guardaba así en la BD. Aquí target y rel salen del
 * href (app/lib/enlacesContenido.js): internos sin ninguno, externos en
 * pestaña nueva sin nofollow. Lo que trajera el HTML guardado se ignora.
 */
export const EnlaceRoom714 = Link.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      target: { default: null, renderHTML: (attrs) => ({ target: atributosEnlace(attrs.href).target }) },
      rel: { default: null, renderHTML: (attrs) => ({ rel: atributosEnlace(attrs.href).rel }) },
    };
  },
}).configure({
  openOnClick: false,
  // Sin target ni rel por defecto: los decide el href.
  HTMLAttributes: { target: null, rel: null, class: "text-red-500 underline cursor-pointer" },
});
