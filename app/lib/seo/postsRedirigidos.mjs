// Posts del blog fusionados en otro y redirigidos por código.
//
// Se redirigen aquí, en next.config.mjs, y no con la tabla PostRedirect,
// porque estas redirecciones se resuelven antes que la ruta dinámica
// /[lang]/blog/[slug] sin tocar la base de datos: funcionan aunque el post
// siga existiendo y publicado, y no añaden una consulta por visita.
//
// De esta lista salen dos cosas, para que no puedan desincronizarse:
// las redirecciones de next.config.mjs y las URLs que el sitemap omite
// (anunciar a Google una URL que redirige es mandarle a rastrear un salto).
//
// Va en .mjs por lo mismo que routes.mjs: next.config.mjs lo carga Node
// directamente.

/** Slugs sin el prefijo /{lang}/blog/. */
export const POSTS_REDIRIGIDOS = [
  // 2026-11: tres duplicados de "diseño de producto vs UX" que competían en
  // Google con el principal. Su contenido útil ya está en el principal.
  {
    lang: "es",
    de: "diferencia-diseno-de-producto-y-diseno-ux",
    a: "diferencia-entre-diseno-de-producto-y-diseno-ux",
  },
  {
    lang: "es",
    de: "diferencia-diseno-producto-vs-ux-respuesta-util",
    a: "diferencia-entre-diseno-de-producto-y-diseno-ux",
  },
  {
    lang: "es",
    de: "diferencia-diseno-producto-ux-cuando-importa",
    a: "diferencia-entre-diseno-de-producto-y-diseno-ux",
  },
  {
    lang: "en",
    de: "product-design-vs-ux-design-difference",
    a: "difference-between-product-design-and-ux-design",
  },
  {
    lang: "en",
    de: "product-design-vs-ux-design-useful-answer",
    a: "difference-between-product-design-and-ux-design",
  },
  {
    lang: "en",
    de: "product-design-vs-ux-design-when-it-matters",
    a: "difference-between-product-design-and-ux-design",
  },
  // 2026-12: slug que nunca existió con este nombre, pero dos posts en inglés
  // lo enlazaban (auditoría de octubre, docs/seo-audit-2026-10.md) y Google
  // lo registra como 404. Es el título antiguo del post de user research.
  {
    lang: "en",
    de: "user-research-dies-when-it-becomes-a-deliverable",
    a: "user-research-the-asset-that-dies-the-moment-it-becomes-a-deliverable",
  },
  // 2026-12: «Construir antes de validar» (mayo) y «Cómo validar una idea de
  // producto digital» (noviembre) competían por las mismas búsquedas. Se queda
  // el de noviembre, que es la búsqueda objetivo de C1.
  {
    lang: "es",
    de: "construir-antes-de-validar-el-error-de-producto-que-destruye-startups",
    a: "como-validar-una-idea-de-producto-digital",
  },
  {
    lang: "en",
    de: "build-before-validating-the-product-mistake-killing-startups",
    a: "how-to-validate-a-digital-product-idea",
  },
  // El de mayo era a su vez el destino de la consolidación de agosto
  // (PostRedirect). Sus orígenes van directos al de noviembre: si no, harían
  // dos saltos (PostRedirect al de mayo y este al de noviembre). Las
  // redirecciones de aquí se resuelven antes que las de la tabla.
  {
    lang: "es",
    de: "la-incomodidad-necesaria-definiendo-al-nuevo-product-manager",
    a: "como-validar-una-idea-de-producto-digital",
  },
  {
    lang: "es",
    de: "el-filtro-contra-la-velocidad-vacia",
    a: "como-validar-una-idea-de-producto-digital",
  },
  {
    lang: "es",
    de: "ia-no-es-un-problema-es-quizas-una-solucion-volviendo-al-jtbd",
    a: "como-validar-una-idea-de-producto-digital",
  },
  {
    lang: "es",
    de: "volviendo-a-las-bases-el-ceo-del-producto",
    a: "como-validar-una-idea-de-producto-digital",
  },
  {
    lang: "es",
    de: "el-minimum-lovable-product-mlp",
    a: "como-validar-una-idea-de-producto-digital",
  },
  {
    lang: "en",
    de: "necessary-discomfort-defining-the-new-product-manager",
    a: "how-to-validate-a-digital-product-idea",
  },
  {
    lang: "en",
    de: "the-filter-against-empty-speed",
    a: "how-to-validate-a-digital-product-idea",
  },
  {
    lang: "en",
    de: "ai-isnt-a-problem-its-maybe-a-solution-returning-to-jtbd",
    a: "how-to-validate-a-digital-product-idea",
  },
  {
    lang: "en",
    de: "back-to-basics-the-product-ceo",
    a: "how-to-validate-a-digital-product-idea",
  },
  {
    lang: "en",
    de: "the-minimum-lovable-product-mlp",
    a: "how-to-validate-a-digital-product-idea",
  },
];

/** Filas { de, a } con la ruta completa, en el formato de RENOMBRADAS. */
export function redireccionesDePosts() {
  return POSTS_REDIRIGIDOS.map(({ lang, de, a }) => ({
    de: `/${lang}/blog/${de}`,
    a: `/${lang}/blog/${a}`,
  }));
}

const redirigidos = new Set(
  POSTS_REDIRIGIDOS.map(({ lang, de }) => `${lang}/${de}`),
);

/** true si la URL de ese post redirige y no debe ir al sitemap. */
export function estaRedirigido(lang, slug) {
  return redirigidos.has(`${lang}/${slug}`);
}
