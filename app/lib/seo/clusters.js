// Clusters, páginas de destino y búsquedas del posicionamiento, en código.
//
// Es el reflejo de seo/posicionamiento.md (la fuente de verdad, aprobada el
// 2026-09-25): si cambia allí, cambia aquí. Lo usan el generador de posts
// (prompt y validación) y cualquier cosa que tenga que saber a qué página
// enlaza un post o qué búsquedas no puede perseguir.

import { path } from "../routes.mjs";

/**
 * Los tres clusters más la IA transversal. `page` es la clave de ROUTES de
 * la página a la que enlazan los posts del cluster. `postQueries` son las
 * búsquedas complementarias libres para posts (hipótesis del documento,
 * sin volumen validado todavía). `topic` es el tema que declara el JSON-LD
 * de los posts (`about`): el nombre sin aclaraciones internas.
 */
export const CLUSTERS = {
  C1: {
    name: { es: "Ideación y discovery de producto digital", en: "Digital product ideation and discovery" },
    topic: { es: "Ideación y discovery de producto digital", en: "Digital product ideation and discovery" },
    page: "empezarDeCero",
    postQueries: {
      es: ["validar una idea de producto digital", "discovery de producto digital", "definir el MVP de un producto digital"],
      en: ["validate a digital product idea", "digital product discovery", "how to define an MVP"],
    },
  },
  C2: {
    name: { es: "Diseño de producto y experiencia de cliente", en: "Product design and customer experience" },
    topic: { es: "Diseño de producto y experiencia de cliente", en: "Product design and customer experience" },
    page: "productoClientes",
    postQueries: {
      es: ["mejorar la experiencia de cliente digital", "reducir el abandono en el alta", "diseño del área de cliente", "sistema de diseño multimarca"],
      en: ["improve digital customer experience", "reduce sign-up drop-off", "customer portal design", "multi-brand design system"],
    },
  },
  C3: {
    name: { es: "Desarrollo de software de producto", en: "Product software development" },
    topic: { es: "Desarrollo de software de producto", en: "Product software development" },
    page: "productoEquipo",
    postQueries: {
      es: ["modernizar software interno", "desarrollo de back-office a medida", "migrar un sistema heredado sin parar la operación", "arquitectura de producto digital"],
      en: ["internal software modernisation", "custom back-office development", "legacy system migration", "digital product architecture"],
    },
  },
  IA: {
    name: { es: "IA aplicada al producto (ligada a experiencia de cliente)", en: "AI applied to the product (tied to customer experience)" },
    topic: { es: "IA aplicada al producto", en: "AI applied to the product" },
    page: "iaProducto",
    postQueries: {
      es: ["IA en la experiencia de cliente", "modelo canónico de datos para IA"],
      en: ["AI in customer experience", "canonical data model for AI"],
    },
  },
};

/**
 * Frase de respaldo con el enlace a la página del cluster, para el post
 * generado que llegue sin él. `[[…]]` marca el anclaje. Genérica a propósito:
 * es la red, no lo normal (el prompt pide un enlace escrito para el post).
 */
export const FALLBACK_LINK_SENTENCE = {
  C1: {
    es: "Si estás en ese punto, así es como [[llevamos una idea a producto en producción]].",
    en: "If that is where you are, this is how [[we take an idea to a product in production]].",
  },
  C2: {
    es: "Es el tipo de problema que resolvemos cuando [[rediseñamos el producto que usan tus clientes]].",
    en: "It is the kind of problem we solve when [[we redesign the product your customers use]].",
  },
  C3: {
    es: "Es el tipo de problema que resolvemos cuando [[modernizamos el software que usa tu equipo]].",
    en: "It is the kind of problem we solve when [[we modernise the software your team uses]].",
  },
  IA: {
    es: "Es el tipo de problema que resolvemos cuando [[llevamos la IA de piloto a producción]] dentro de un producto.",
    en: "It is the kind of problem we solve when [[we take AI from pilot to production]] inside a product.",
  },
};

/** Cluster por defecto de cada categoría del blog (punto de partida, no regla). */
export const CATEGORY_CLUSTER = { PRODUCT: "C1", UX: "C2", DESIGN: "C2", TECH: "C3" };

/**
 * Búsquedas reservadas a una página: ningún post puede perseguirlas (ni en
 * el título, ni en el metaTitle, ni como búsqueda objetivo). Incluye las
 * fijas y las complementarias asignadas a páginas.
 */
export const RESERVED_QUERIES = {
  es: [
    "empresa de producto digital",
    "diseño y desarrollo de producto digital",
    "estudio de producto digital",
    "desarrollo de producto digital",
    "diseño de producto digital",
    "experiencia de cliente producto digital",
    "de idea a producto digital",
    "rediseño de onboarding",
    "llevar un piloto de IA a producción",
  ],
  en: [
    "digital product company",
    "digital product design and development",
    "digital product studio",
    "digital product development",
    "digital product design",
    "customer experience digital product",
    "from idea to digital product",
    "onboarding redesign",
    "ai pilot to production",
  ],
};

/** Casos publicados (anónimos). `about` sirve para decidir si un post encaja. */
export const CASES = [
  { key: "saasAutogestion", about: { es: "SaaS B2B regulado: autogestión de clientes y reducción de soporte", en: "Regulated B2B SaaS: customer self-service and less support load" } },
  { key: "activacionCanonico", about: { es: "Plataforma B2B2C: activación, sistema de diseño multimarca y modelo canónico para IA", en: "B2B2C platform: activation, multi-brand design system and canonical model for AI" } },
  { key: "iaEcommerce", about: { es: "E-commerce de alimentación: IA sobre la tienda sin tocarla", en: "Online grocery: AI on top of the store without touching it" } },
];

export function clusterForCategory(category) {
  return CATEGORY_CLUSTER[category] ?? "C2";
}

/** URL relativa de la página de un cluster en un idioma: "/es/empezar-de-cero". */
export function clusterHref(cluster, lang) {
  const c = CLUSTERS[cluster];
  return c ? path(c.page, lang) : null;
}

/** URLs relativas de los casos en un idioma. */
export function caseHrefs(lang) {
  return CASES.map((c) => path(c.key, lang));
}

/**
 * El post principal de cada cluster (slug por idioma). Los posts nuevos lo
 * enlazan en el cuerpo, el bloque "Artículos relacionados" lo muestra siempre
 * y la página Cómo trabajamos enlaza a los tres. IA no tiene. Si se
 * despublica o cambia de slug, cambia aquí: el generador comprueba contra el
 * corpus que siga publicado antes de enlazarlo.
 */
export const PILLAR_POSTS = {
  C1: { es: "que-es-el-discovery-de-producto-digital", en: "what-is-digital-product-discovery" },
  C2: {
    es: "como-medir-la-experiencia-de-cliente-en-un-producto-digital",
    en: "how-to-measure-customer-experience-digital-product",
  },
  C3: { es: "fases-del-desarrollo-de-un-producto-digital", en: "phases-of-digital-product-development" },
};

export function pillarSlug(cluster, lang) {
  return PILLAR_POSTS[cluster]?.[lang] ?? null;
}

/** URL relativa del post principal de un cluster: "/es/blog/…". */
export function pillarHref(cluster, lang) {
  const slug = pillarSlug(cluster, lang);
  return slug ? `/${lang}/blog/${slug}` : null;
}

/** URL relativa de Cómo trabajamos, a la que enlaza cada post nuevo. */
export function aboutHref(lang) {
  return path("comoTrabajamos", lang);
}

/**
 * Anclajes del enlace a Cómo trabajamos. Se reparten entre posts (uno por
 * post, elegido por su slug) para que no todos los enlaces lleven el mismo
 * texto. Sin "empresa de producto digital": esa búsqueda es de la home
 * (seo/posicionamiento.md).
 */
export const ABOUT_ANCHORS = {
  es: [
    "diseño y desarrollo de producto digital",
    "estudio de producto digital",
    "cómo trabajamos",
    "nuestro método de trabajo",
  ],
  en: [
    "digital product design and development",
    "digital product studio",
    "how we work",
    "our way of working",
  ],
};

/**
 * Frases de respaldo para el post generado que llegue sin alguno de los dos
 * enlaces. `[[…]]` marca el anclaje; en la de Cómo trabajamos, `{anchor}` se
 * sustituye por uno de ABOUT_ANCHORS.
 */
export const FALLBACK_PILLAR_SENTENCE = {
  C1: {
    es: "Si quieres el proceso completo, aquí explicamos [[qué es el discovery de producto digital]].",
    en: "For the full process, here is [[what digital product discovery is]].",
  },
  C2: {
    es: "Para ponerle números, aquí contamos [[cómo medir la experiencia de cliente en un producto digital]].",
    en: "To put numbers on it, here is [[how to measure customer experience in a digital product]].",
  },
  C3: {
    es: "Para verlo en contexto, aquí repasamos [[las fases del desarrollo de un producto digital]].",
    en: "To see it in context, here we go through [[the phases of digital product development]].",
  },
};

export const FALLBACK_ABOUT_SENTENCE = {
  es: "Así lo abordamos en Room 714: [[{anchor}]].",
  en: "This is how we approach it at Room 714: [[{anchor}]].",
};

/** Índice estable a partir de un texto (el slug del post): mismo post, mismo anclaje. */
export function indiceEstable(texto, n) {
  let h = 0;
  for (const ch of String(texto || "")) h = (h * 31 + ch.codePointAt(0)) >>> 0;
  return n > 0 ? h % n : 0;
}

/** El anclaje sugerido para el enlace a Cómo trabajamos de un post. */
export function aboutAnchorFor(semilla, lang) {
  const lista = ABOUT_ANCHORS[lang] || ABOUT_ANCHORS.es;
  return lista[indiceEstable(semilla, lista.length)];
}

/**
 * El post principal que debe aparecer en "Artículos relacionados": el del
 * cluster del post, salvo que sea él mismo, buscado en la lista de posts que
 * la página ya ha cargado (sin consultas nuevas). null si no toca o si el
 * principal no está publicado.
 */
export function pillarForRelated({ cluster, slug, lang, posts }) {
  const pilar = pillarSlug(cluster, lang);
  if (!pilar || pilar === slug) return null;
  return (posts || []).find((p) => p.slug === pilar) ?? null;
}

/**
 * Los relacionados con el post principal del cluster delante. Si ya estaba
 * entre ellos se mueve al principio; si no, entra y sale el último, para que
 * el bloque mantenga su tamaño y el principal se vea también en móvil.
 */
export function relatedConPilar(relacionados, pilar, limite = relacionados.length) {
  if (!pilar) return relacionados;
  const resto = relacionados.filter((p) => p.id !== pilar.id);
  return [pilar, ...resto].slice(0, Math.max(limite, 1));
}

/** Los tres clusters del posicionamiento. IA se queda solo para los posts que ya lo tenían. */
export const CLUSTERS_POSICIONAMIENTO = ["C1", "C2", "C3"];

/**
 * El cluster de un post, deducido de sus enlaces internos: el de la página de
 * cluster a la que enlaza. No se guarda en BD; el generador mete exactamente
 * un enlace a esa página, y los posts antiguos lo recibieron con
 * scripts/seo-aplicar-clusters-posts.mjs. Sin enlace, null (fuera de cluster).
 */
export function clusterFromHrefs(hrefs, lang) {
  const set = new Set(hrefs || []);
  return Object.keys(CLUSTERS).find((c) => set.has(clusterHref(c, lang))) ?? null;
}

/** Igual que clusterFromHrefs, a partir del HTML del cuerpo del post. */
export function clusterOfContent(content, lang) {
  const hrefs = [...String(content || "").matchAll(/href="(?:https?:\/\/(?:www\.)?room714\.com)?(\/[^"#?]*)/g)].map((m) => m[1]);
  return clusterFromHrefs(hrefs, lang);
}

/**
 * Las búsquedas reservadas que aparecen en un texto (sin distinguir
 * mayúsculas). `permitidas`: las que no cuentan (ver reservadasPermitidas).
 */
export function reservedQueriesIn(text, lang, permitidas = []) {
  const t = String(text || "").toLowerCase();
  return (RESERVED_QUERIES[lang] || []).filter((q) => t.includes(q.toLowerCase()) && !permitidas.includes(q));
}

/**
 * Las reservadas que contiene la búsqueda objetivo del día, en los dos idiomas
 * (las listas es y en van en paralelo). Solo pasa con los temas aprobados
 * expresamente en la cola (TEMAS_APROBADOS_DIC_2026): ese post puede usarlas.
 */
export function reservadasPermitidas(targetQuery) {
  if (!targetQuery) return { es: [], en: [] };
  const t = String(targetQuery).toLowerCase();
  const indices = RESERVED_QUERIES.es.map((q, i) => (t.includes(q.toLowerCase()) ? i : -1)).filter((i) => i >= 0);
  return { es: indices.map((i) => RESERVED_QUERIES.es[i]), en: indices.map((i) => RESERVED_QUERIES.en[i]) };
}
