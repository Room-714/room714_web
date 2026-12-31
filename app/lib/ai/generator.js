import { getAnthropicClient, MODEL } from "./anthropic";
import { EDITORIAL_GUIDE, FEW_SHOT_EXAMPLES, LINKEDIN_GUIDE } from "./editorialGuide";
import {
  CASES,
  CLUSTERS,
  CLUSTERS_POSICIONAMIENTO,
  FALLBACK_ABOUT_SENTENCE,
  FALLBACK_LINK_SENTENCE,
  FALLBACK_PILLAR_SENTENCE,
  RESERVED_QUERIES,
  aboutAnchorFor,
  aboutHref,
  caseHrefs,
  clusterForCategory,
  clusterHref,
  pillarHref,
  pillarSlug,
  reservedQueriesIn,
  reservadasPermitidas,
} from "../seo/clusters";
import { respondeABusqueda } from "../seo/busquedasObjetivo";
import { FALLBACK_VENTA_SENTENCE, paginaDeVenta } from "../seo/compra";
import { normalizarEnlaces } from "../enlacesContenido";
import {
  HEAD_TERMS,
  MAX_MENCIONES_PROMPT,
  headTermsDe,
  contarMenciones,
  describirProblemas,
  problemasHeadTerms,
  terminosPermitidos,
} from "../seo/headTerms";
import { metasRepetidas } from "./duplicados";
import {
  MAX_GENERACION_MS,
  MAX_REESCRITURA_MS,
  MIN_INTENTO_GENERACION_MS,
  RESERVA_TRAS_GENERAR_MS,
  crearReloj,
  esTimeout,
  opcionesDeTiempo,
  segundos,
} from "./tiempos";

const POST_TOOL = {
  name: "create_blog_post",
  description:
    "Crea un post de blog de Room 714 en español e inglés siguiendo la guía editorial.",
  input_schema: {
    type: "object",
    properties: {
      title_es: {
        type: "string",
        description: "Título en español (es el H1). Punzante, no genérico. Sin ningún TÉRMINO PRINCIPAL del prompt.",
      },
      title_en: {
        type: "string",
        description: "Título en inglés. No traducción literal del ES.",
      },
      slug_es: {
        type: "string",
        description:
          "Slug URL en español. Minúsculas, guiones, sin acentos, máx 70 chars. Sin ningún TÉRMINO PRINCIPAL del prompt.",
      },
      slug_en: {
        type: "string",
        description: "Slug URL en inglés. Mismo formato que slug_es.",
      },
      tags_es: {
        type: "array",
        items: { type: "string" },
        description: "3-5 tags en español, minúsculas, sin acentos.",
      },
      tags_en: {
        type: "array",
        items: { type: "string" },
        description: "3-5 tags en inglés, minúsculas.",
      },
      content_es: {
        type: "string",
        description:
          "Contenido HTML en español compatible con TipTap. Usa <p>, <h2>, <ul><li>, <blockquote>, <strong>. NO incluyas el título.",
      },
      content_en: {
        type: "string",
        description: "Contenido HTML en inglés, mismo formato que content_es.",
      },
      image_query: {
        type: "string",
        description:
          "Frase corta en inglés (3-6 palabras) para buscar imagen en Unsplash.",
      },
      meta_description_es: {
        type: "string",
        description:
          "Meta description en español (120-155 chars). Resume el ángulo central de forma punzante para CTR en Google. Sin punto final si es ajustada.",
      },
      meta_description_en: {
        type: "string",
        description: "Meta description en inglés (120-155 chars).",
      },
      cluster: {
        type: "string",
        // IA se queda para los posts que ya lo tenían: los nuevos van a uno
        // de los tres clusters del posicionamiento (lo vigila clusters.test.js).
        enum: CLUSTERS_POSICIONAMIENTO,
        description:
          "Cluster del post (ver sección POSICIONAMIENTO del prompt). Uno solo.",
      },
      target_query_es: {
        type: "string",
        description:
          "Búsqueda objetivo en español: una complementaria de la lista del prompt o una variante long tail concreta. NUNCA una PROHIBIDA ni un TÉRMINO PRINCIPAL (ni que lo contenga).",
      },
      target_query_en: {
        type: "string",
        description: "Búsqueda objetivo en inglés, equivalente a la ES.",
      },
      meta_title_es: {
        type: "string",
        description:
          "Meta title en español, MÁXIMO 49 caracteres (el sitio añade ' | Room 714'). Orientado a target_query_es. Distinto del título. Sin ningún TÉRMINO PRINCIPAL.",
      },
      meta_title_en: {
        type: "string",
        description: "Meta title en inglés, MÁXIMO 49 caracteres.",
      },
    },
    required: [
      "title_es",
      "title_en",
      "slug_es",
      "slug_en",
      "tags_es",
      "tags_en",
      "content_es",
      "content_en",
      "image_query",
      "meta_description_es",
      "meta_description_en",
      "cluster",
      "target_query_es",
      "target_query_en",
      "meta_title_es",
      "meta_title_en",
    ],
  },
};

// Límites de los metadatos. El meta title lleva 49 porque el layout le añade
// " | Room 714" (11) y Google corta hacia los 60.
export const META_TITLE_MAX = 49;
export const META_DESCRIPTION_MAX = 155;

/**
 * El bloque de posicionamiento del prompt de usuario: cluster sugerido,
 * búsquedas libres y prohibidas, URL de la página del cluster y casos.
 * Sale de app/lib/seo/clusters.js, que refleja seo/posicionamiento.md.
 * Con `cluster` (el del día, app/lib/seo/busquedasObjetivo.js) el cluster
 * deja de ser una sugerencia; con `targetQuery` la búsqueda objetivo también.
 * Exportada solo para poder probarla.
 */
export function buildSeoBlock(category, { cluster, targetQuery, anchorSeed } = {}) {
  const suggested = cluster ?? clusterForCategory(category);
  // El anclaje sugerido para Cómo trabajamos cambia de un día a otro para que
  // los posts no repitan todos el mismo texto de enlace.
  const semilla = anchorSeed ?? `${targetQuery ?? category}-${new Date().toISOString().slice(0, 10)}`;
  const anclaEs = aboutAnchorFor(semilla, "es");
  const anclaEn = aboutAnchorFor(semilla, "en");
  const clusters = CLUSTERS_POSICIONAMIENTO.map((key) => [key, CLUSTERS[key]])
    .map(
      ([key, c]) =>
        `- **${key}** — ${c.name.es}${key === suggested ? (cluster ? " ← CLUSTER DEL DÍA" : " ← SUGERIDO para hoy") : ""}\n` +
        `  - Página del cluster: ES \`${clusterHref(key, "es")}\` · EN \`${clusterHref(key, "en")}\`\n` +
        `  - Post principal del cluster: ES \`${pillarHref(key, "es")}\` · EN \`${pillarHref(key, "en")}\`\n` +
        `  - Búsquedas libres para posts: ES ${c.postQueries.es.map((q) => `"${q}"`).join(", ")} · EN ${c.postQueries.en.map((q) => `"${q}"`).join(", ")}`,
    )
    .join("\n");
  const casesEs = caseHrefs("es");
  const casesEn = caseHrefs("en");
  const cases = CASES.map(
    (c, i) => `- ES \`${casesEs[i]}\` · EN \`${casesEn[i]}\` — ${c.about.es}`,
  ).join("\n");

  return `## POSICIONAMIENTO Y SEO (obligatorio)

${
    cluster
      ? `Categoría de hoy: ${category}. Cluster del día: **${cluster}**. Es obligatorio: no lo cambies.`
      : `Categoría de hoy: ${category}. Cluster sugerido: **${suggested}**. Cámbialo solo si el tema encaja claramente en otro.`
  }
${targetQuery ? buildTargetQueryBlock(targetQuery) : ""}
### Clusters
${clusters}

### Búsquedas PROHIBIDAS (son de las páginas de servicio; no las uses en title, meta_title ni target_query)
- ES: ${RESERVED_QUERIES.es.map((q) => `"${q}"`).join(", ")}
- EN: ${RESERVED_QUERIES.en.map((q) => `"${q}"`).join(", ")}
${excepcionReservadas(targetQuery)}
${buildHeadTermsBlock()}${excepcionTerminos(targetQuery)}
### Casos aprobados (la ÚNICA lista de casos de cliente que puedes usar)
Enlaza a uno SOLO si el tema encaja de verdad; máximo uno por idioma.
${cases}

**No inventes casos de cliente.** No menciones clientes de Room 714, sectores concretos en los que hayamos trabajado ni cifras de proyectos reales (plazos, porcentajes de mejora, presupuestos, tamaños de equipo) salvo lo que dice literalmente la lista de casos aprobados de arriba. Nada de "un cliente del sector seguros", "en un proyecto reciente redujimos un 40 %" ni similares. Si necesitas un ejemplo, usa una empresa pública conocida que no sea cliente o un escenario hipotético presentado como tal ("imagina una empresa que…"), sin atribuírselo a Room 714.

### Qué tienes que entregar
${
    targetQuery
      ? `- \`cluster\` = ${suggested}; \`target_query_es\` = la búsqueda objetivo de hoy y \`target_query_en\` su equivalente en inglés.`
      : "- `cluster`, `target_query_es`/`target_query_en` (una búsqueda libre o una variante long tail cercana; nunca una prohibida)."
  }
- \`title_es\`/\`title_en\` orientados a esa búsqueda, sin perder el tono punzante de la guía.
- \`meta_title_es\`/\`meta_title_en\` de MÁXIMO ${META_TITLE_MAX} caracteres y \`meta_description_es\`/\`meta_description_en\` de 120-${META_DESCRIPTION_MAX}.
- Exactamente UN enlace por idioma a la página del cluster elegido, con su URL literal, dentro de un <p> (normalmente en el cierre), con anclaje natural.
- Exactamente UN enlace por idioma al **post principal del cluster elegido**, con su URL literal, dentro de un <p> del cuerpo (no en el cierre), donde el lector quiera profundizar. Anclaje descriptivo de lo que va a encontrar, no "aquí" ni "este artículo".
- Exactamente UN enlace por idioma a **Cómo trabajamos** (ES \`${aboutHref("es")}\` · EN \`${aboutHref("en")}\`), dentro de un <p>, con anclaje natural. Anclaje sugerido para hoy: ES "${anclaEs}" · EN "${anclaEn}" (puedes declinarlo o ajustarlo para que encaje en la frase, pero no uses el mismo texto que en el enlace a la página del cluster).
${buildVentaLine(targetQuery)}- Esos enlaces van a URLs distintas y en párrafos distintos; ninguno se repite.
- Ningún TÉRMINO PRINCIPAL en \`slug\`, \`title\` (H1), \`meta_title\` ni \`target_query\`; en el cuerpo, como mucho ${MAX_MENCIONES_PROMPT} veces cada uno y con la primera mención enlazada a su página.
- Ángulo: la experiencia de cliente primero.`;
}

// Los temas de la cola de compra llevan en el título términos principales de su
// página de venta: ese día, y solo esos, están permitidos.
function excepcionTerminos(targetQuery) {
  const permitidos = [...terminosPermitidos(targetQuery)];
  if (!permitidos.length) return "";
  return `- **Excepción de hoy**, por encima de cualquier otra regla sobre términos principales: la búsqueda objetivo está aprobada. En castellano SÍ puedes usar ${permitidos.map((t) => `"${t}"`).join(", ")} en \`slug\`, \`title\`, \`meta_title\`, \`target_query\` y en el cuerpo, con naturalidad y sin repetirlos en cada párrafo. El título plantea la pregunta de la búsqueda, no el servicio: el servicio es de su página de venta, a la que enlazas. Los demás términos siguen prohibidos.
`;
}

// Los posts de la cola de compra (app/lib/seo/compra.js) enlazan además a su
// página de venta, que solo existe en castellano.
function buildVentaLine(targetQuery) {
  const venta = paginaDeVenta(targetQuery);
  if (!venta) return "";
  return `- Este post es para alguien que está a punto de contratar en España. Exactamente UN enlace, SOLO en \`content_es\`, a la **página de venta** \`${venta.href}\`, dentro de un <p> del cuerpo, donde el lector se plantee encargarlo, con anclaje natural. En \`content_en\` no la enlaces: no existe en inglés. Si mencionas un término principal de esa página, ese es el enlace.
- Las cifras de coste, en euros y como rangos orientativos de mercado, diciendo de qué dependen. Nunca como tarifas ni resultados de Room 714.
`;
}

/**
 * Los términos principales (app/lib/seo/headTerms.js) y su página dueña.
 * Exportada solo para poder probarla.
 */
export function buildHeadTermsBlock() {
  const lista = HEAD_TERMS.map((t) =>
    t.en
      ? `- ES "${t.es}" → \`${t.owner.es}\` · EN "${t.en}" → \`${t.owner.en}\``
      : `- ES "${t.es}" → \`${t.owner.es}\` (solo en castellano)`,
  ).join("\n");
  return `### TÉRMINOS PRINCIPALES (cada uno tiene su página dueña; el post no compite con ella)
${lista}

- No los uses, ni una frase que los contenga (tampoco con artículo o en plural: "desarrollo de un producto digital", "empresas de producto digital"), en \`slug\`, \`title\` (que es el H1), \`meta_title\` ni \`target_query\`, en ningún idioma.
- En lugar del término genérico, elige una variante long tail concreta de lo que trata el post: por ejemplo "handoff entre diseño y desarrollo" o "cómo estimar un MVP", no "desarrollo de producto digital".
- En el cuerpo, cada término **como máximo ${MAX_MENCIONES_PROMPT} veces** por idioma.
- La **primera mención** de cada término en el cuerpo va enlazada a su página dueña, con su URL literal. Si esa URL es la de un enlace que ya tienes que poner (Cómo trabajamos o el post principal del cluster), ese mismo enlace cuenta: no añadas otro a la misma URL.
`;
}

// La búsqueda objetivo del día (app/lib/seo/busquedasObjetivo.js): fija el
// tema del post y qué piezas tienen que responder a ella.
// Los temas aprobados expresamente (TEMAS_APROBADOS_DIC_2026) pueden contener
// una búsqueda reservada: ese día, y solo para esas palabras, no está prohibida.
function excepcionReservadas(targetQuery) {
  const { es, en } = reservadasPermitidas(targetQuery);
  if (!es.length) return "";
  return `- Excepción de hoy: la búsqueda objetivo está aprobada aunque contiene ${es.map((q) => `"${q}"`).join(", ")} (EN: ${en.map((q) => `"${q}"`).join(", ")}). En este post sí puedes usarlas en title, meta_title y target_query; las demás siguen prohibidas.
`;
}

function buildTargetQueryBlock(targetQuery) {
  return `
### Búsqueda objetivo de hoy (OBLIGATORIA)
"${targetQuery}"

- El post responde a esta búsqueda: escribe para quien la hace, contesta pronto a lo que pregunta y después aporta el criterio de Room 714.
- \`target_query_es\` es exactamente esta búsqueda; \`target_query_en\`, su equivalente natural en inglés.
- El título (\`title_es\`, que es el H1), la \`meta_description_es\` y el PRIMER párrafo de \`content_es\` responden a esta búsqueda y llevan sus palabras clave de forma natural. Lo mismo en inglés con \`target_query_en\`.
`;
}

function buildCachedSystemBlocks() {
  const examplesText = FEW_SHOT_EXAMPLES.map(
    (ex, i) => `## Ejemplo ${i + 1} (categoría ${ex.category})

Título: ${ex.title_es}
Tags: ${ex.tags_es.join(", ")}
Image query: ${ex.image_query}

Contenido HTML:
${ex.content_es}`,
  ).join("\n\n---\n\n");

  return [
    {
      type: "text",
      text: EDITORIAL_GUIDE,
      cache_control: { type: "ephemeral" },
    },
    {
      type: "text",
      text: `# Ejemplos de posts publicados por Room 714 (referencia de TONO, VOZ y ÁNGULO crítico ÚNICAMENTE)\n\n**IMPORTANTE sobre estos ejemplos**: son posts cortos (350-500 palabras) de la fase anterior del blog. La nueva pauta editorial pide posts de **1500-2500 palabras** con 3-4 secciones H2 y subsecciones H3 cuando hagan falta. Usa estos ejemplos para entender el tono Room 714, las analogías ("portaaviones", "impuesto de lujo"), el ángulo crítico-pragmático y la estructura (apertura punzante, viñetas tempranas, H2 con dos puntos, blockquote opcional, cierre con CTA hacia Room 714). NO los uses como referencia de longitud — multiplica.\n\n${examplesText}`,
      cache_control: { type: "ephemeral" },
    },
  ];
}

function formatTrendingItem(it, i) {
  const source = it.source ? ` — ${it.source}` : "";
  const desc = it.description ? `\n   ${it.description}` : "";
  return `${i + 1}. "${it.title}"${source}${desc}`;
}

const CROSS_ACTION_BRIEF = {
  comment_personal:
    "COMENTARIO DE JOSÉ. Esta variante la publica la página de Room714, y José comenta debajo desde su perfil personal. Escribe en cross_note ese comentario: 1-2 frases en primera persona que APORTEN un dato, un matiz o un contraejemplo que no esté en el post. Prohibido el elogio genérico tipo 'gran reflexión'.",
  reshare_company:
    "RECOMPARTICIÓN DE ROOM714. Esta variante la publica José desde su perfil, y la página de Room714 la recomparte. Escribe en cross_note la línea con la que la página lo comparte: 1-2 frases en voz corporativa de Room714, que enmarquen por qué el tema importa. NO repitas el hook del post.",
};

// Corpus completo agrupado por categoría. Con más de 75 artículos publicados,
// pasarle al modelo solo los 10 recientes dejaba libre cualquier tema de hace
// más de cinco semanas, y Google ya marcó varios pares como duplicados.
function buildPublishedCorpusBlock(publishedCorpus) {
  if (!publishedCorpus?.length) return "";

  const byCategory = new Map();
  for (const post of publishedCorpus) {
    const list = byCategory.get(post.category) || [];
    const title = post.title_es || post.title_en || "(sin título)";
    const tags = post.tags?.length ? ` [${post.tags.join(", ")}]` : "";
    // Los programados y borradores también cuentan: también se pisan.
    const estado = post.estado && post.estado !== "publicado" ? `, ${post.estado}` : "";
    list.push(`- "${title}" (${post.date}${estado})${tags}`);
    byCategory.set(post.category, list);
  }

  const sections = [...byCategory.entries()]
    .map(([cat, lines]) => `### ${cat}\n${lines.join("\n")}`)
    .join("\n\n");

  return `

## Corpus ya existente — NO repitas ninguno de estos temas ni ángulos

Estos son TODOS los artículos de Room714: publicados, programados y borradores. Antes de escribir, compruébalo contra esta lista. NO repitas un tema ya cubierto: si tu idea comparte la pregunta o la tesis central con cualquiera de ellos, aunque el enfoque o el título sean distintos, no la escribas así. Propón un ángulo NUEVO, que ninguno de estos artículos tenga. Reescribir un tema ya cubierto hace que Google trate ambos como duplicados y no indexe ninguno. Tampoco reutilices sus títulos ni sus meta descriptions.

${sections}`;
}

// Exportada solo para poder probarla; el flujo normal entra por
// generatePostDraft.
export function buildUserPrompt({
  category,
  trending,
  recentPosts,
  publishedCorpus,
  cluster,
  targetQuery,
  tema,
  angulo,
}) {
  // El tema y el ángulo los fija antes el planificador (planificador.js), que
  // ya los ha comprobado contra los posts existentes.
  const temaAprobado = tema
    ? `## TEMA Y ÁNGULO APROBADOS

- Tema: **${tema}**
${angulo ? `- Ángulo: ${angulo}\n` : ""}
Ya se ha comprobado que ningún post existente cubre este tema con este ángulo. Escribe sobre esto y no cambies de tema.

`
    : "";

  const trendingText =
    trending.length > 0
      ? trending.slice(0, 18).map(formatTrendingItem).join("\n\n")
      : "(No se pudieron obtener artículos en tendencia para esta categoría. Usa tu criterio editorial.)";

  const recentText =
    recentPosts.length > 0
      ? recentPosts
          .map((p) => {
            const slugs = [];
            if (p.slug_es) slugs.push(`slug_es: ${p.slug_es}`);
            if (p.slug_en) slugs.push(`slug_en: ${p.slug_en}`);
            return `- [${p.category}] "${p.title}" (${p.date}) — ${slugs.join(" | ")}`;
          })
          .join("\n")
      : "(No hay posts recientes en la base de datos.)";

  return `Hoy toca generar un post para la categoría: **${category}**

${temaAprobado}## Tendencias actuales en varios medios (categoría ${category})

Estos son los titulares y resúmenes de artículos que están sonando esta semana en Medium, dev.to, Hacker News, Nielsen Norman Group y/o Smashing Magazine para esta categoría. El campo "— Fuente" indica de dónde sale cada uno. ${
    targetQuery
      ? `HOY EL TEMA LO FIJA LA BÚSQUEDA OBJETIVO ("${targetQuery}", sección POSICIONAMIENTO Y SEO). Usa estas tendencias SOLO para el ángulo: si alguna aporta una tensión que encaje con la búsqueda, apóyate en ella; si ninguna encaja, ignóralas y escribe sin ellas.`
      : "ÚSALOS COMO INSPIRACIÓN TEMÁTICA, no como fuente. Identifica un tema o tensión recurrente (ojo: las ideas con más fuerza son las que aparecen en VARIOS medios) y escribe la opinión ORIGINAL de Room 714 sobre ese tema."
  } NO copies frases, NO traduzcas artículos, NO atribuyas ideas concretas a Room 714 que sean de otros.

${trendingText}

## Posts recientes de Room 714 (NO repetir tema Y enlazar 2-3 como internal links)

${recentText}

## INTERNAL LINKING (SEO)

Dentro de content_es y content_en, **enlaza inline 2-3 posts** de la lista de arriba que tengan conexión natural con el tema que vas a escribir. Esto mejora el SEO y la experiencia del lector.

Formato exacto del enlace (HTML inline dentro de los <p> del contenido):
- En content_es: \`<a href="/es/blog/SLUG_ES">texto natural del enlace</a>\`
- En content_en: \`<a href="/en/blog/SLUG_EN">link text</a>\`

REGLAS CRÍTICAS:
- USA SOLO los slugs que aparecen literalmente en la lista de arriba (slug_es / slug_en). NO inventes ni modifiques slugs.
- El texto del enlace debe fluir natural en la frase, no ser "haz click aquí" ni el título completo.
- Coloca el enlace donde aporte contexto adicional, normalmente en el cuerpo de un párrafo de las secciones H2.
- 2 enlaces mínimo, 3 máximo. Si ninguno de los recientes encaja, NO fuerces el enlace.
- En content_en usa SOLO slugs slug_en (NO slug_es).

${buildSeoBlock(category, { cluster, targetQuery })}

## Tu tarea

${
    targetQuery
      ? `1. Escribe sobre la búsqueda objetivo de hoy ("${targetQuery}"). De las tendencias de arriba toma, como mucho, un ángulo que encaje; si ninguna encaja, prescinde de ellas.`
      : tema
        ? `1. Escribe sobre el tema aprobado ("${tema}"), con su ángulo. Las tendencias solo sirven de apoyo.`
        : `1. Identifica una tensión, tendencia o malentendido recurrente en los titulares de arriba (categoría ${category}).`
  }
2. Escribe un post original con la voz de Room 714, siguiendo la guía editorial y los ejemplos.
3. Asegúrate de que el tema no se solapa con los posts recientes listados.
4. Genera ambas versiones (ES y EN) coherentes pero NO traducción literal: cada una en su idioma nativo.
5. Embedde 2-3 internal links a posts recientes relacionados (sección INTERNAL LINKING).
6. Cumple la sección POSICIONAMIENTO Y SEO: cluster, búsqueda objetivo, meta title, meta description y el enlace a la página del cluster.

Llama al tool create_blog_post con los campos correspondientes.${buildPublishedCorpusBlock(publishedCorpus)}`;
}

// Deja solo los enlaces a posts que existen y a las páginas permitidas
// (`allowedHrefs`: la del cluster y los casos). Cualquier otro se queda en
// su texto. Sin la lista de permitidas, el enlace obligatorio a la página
// del cluster desaparecía aquí sin avisar.
function sanitizeInvalidLinks(html, validSlugs, lang, allowedHrefs = new Set()) {
  if (!html) return html;
  const prefix = `/${lang}/blog/`;
  return html.replace(
    /<a\s+href="([^"]+)"[^>]*>([^<]*)<\/a>/g,
    (match, href, text) => {
      if (allowedHrefs.has(href)) return match;
      if (!href.startsWith(prefix)) return text;
      const slug = href.slice(prefix.length).split(/[?#]/)[0];
      if (validSlugs.has(slug)) return match;
      return text;
    },
  );
}

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Deja el primer enlace a `href` y convierte el resto en su texto. */
function keepFirstLinkTo(html, href) {
  let seen = 0;
  return html.replace(
    new RegExp(`<a\\s+href="${escapeRe(href)}"[^>]*>([^<]*)<\\/a>`, "g"),
    (match, text) => (seen++ === 0 ? match : text),
  );
}

/** Convierte en texto todos los enlaces a `href`. */
function unlinkAll(html, href) {
  return html.replace(new RegExp(`<a\\s+href="${escapeRe(href)}"[^>]*>([^<]*)<\\/a>`, "g"), "$1");
}

/**
 * Añade `sentenceHtml` al último párrafo antes del segundo <h2> (el cuerpo,
 * no el cierre); si no lo hay, al último párrafo.
 */
function appendToBodyParagraph(html, sentenceHtml) {
  const h2s = [...html.matchAll(/<h2[\s>]/g)];
  const corte = h2s[1]?.index ?? -1;
  const i = corte > 0 ? html.lastIndexOf("</p>", corte) : -1;
  if (i === -1) return appendToLastParagraph(html, sentenceHtml);
  return `${html.slice(0, i).replace(/\s+$/, "")} ${sentenceHtml}${html.slice(i)}`;
}

/**
 * Si el post principal de un cluster se puede enlazar desde un post: existe
 * un principal para el cluster, no es el propio post y, con `corpus`
 * (duplicados.js, ya cargado por el orquestador: sin consultas nuevas), sigue
 * publicado y visible. Sin corpus no hay con qué comprobarlo y se da por
 * bueno el slug de PILLAR_POSTS.
 */
export function pilarEnlazable(cluster, lang, { corpus, slugPropio, ahora = new Date() } = {}) {
  const slug = pillarSlug(cluster, lang);
  if (!slug || slug === slugPropio) return false;
  if (!corpus) return true;
  return corpus.some((p) => p[lang]?.slug === slug && p.published && new Date(p.date) <= ahora);
}

/** Añade `sentenceHtml` al final del último párrafo. */
function appendToLastParagraph(html, sentenceHtml) {
  const i = html.lastIndexOf("</p>");
  if (i === -1) return `${html}<p>${sentenceHtml}</p>`;
  return `${html.slice(0, i).replace(/\s+$/, "")} ${sentenceHtml}${html.slice(i)}`;
}

// Palabras que no pueden cerrar un texto recortado: dejarían la frase colgando
// ("…de forma que", "…con el").
const COLGANTES = new Set(
  (
    "a al como con cuando de del donde e el en entre la las lo los ni o para pero por que se si sin su sus u un una y " +
    "a an and as at by for from in into of on or so than that the to which while with"
  ).split(" "),
);

/**
 * Recorta una meta description a `max` caracteres sin dejarla a medias: acaba
 * en la última frase completa si así conserva al menos dos tercios del
 * límite; si no, corta por palabra, quita las palabras colgantes y cierra con
 * "…". Es la red: lo normal es que reescribirDescripcion la deje en su sitio.
 */
export function recortarDescripcion(text, max = META_DESCRIPTION_MAX) {
  const t = String(text).trim().replace(/\s+/g, " ");
  if ([...t].length <= max) return t;
  const cabe = [...t].slice(0, max).join("");

  const finesDeFrase = [...cabe.matchAll(/[.!?…](?=\s|$)/g)].map((m) => m.index + 1);
  const ultimaFrase = finesDeFrase.at(-1);
  if (ultimaFrase && [...cabe.slice(0, ultimaFrase)].length >= Math.round((max * 2) / 3)) return cabe.slice(0, ultimaFrase);

  // Un carácter menos para el "…".
  const palabras = [...cabe].slice(0, max - 1).join("").split(" ");
  palabras.pop(); // la última puede estar partida
  while (palabras.length > 1 && COLGANTES.has(palabras.at(-1).toLowerCase().replace(/[^\p{L}]/gu, ""))) palabras.pop();
  return palabras.join(" ").replace(/[\s,;:.–—-]+$/, "") + "…";
}

/**
 * Pide a la IA que reescriba una meta description que se pasó de largo, en
 * vez de recortarla. Devuelve el texto nuevo, o null si falla, si se vuelve a
 * pasar o si queda demasiado corto (entonces se queda el recorte).
 * `client` se inyecta para poder probarla sin llamar a la API.
 */
export async function reescribirDescripcion({ client, texto, busqueda, lang, max = META_DESCRIPTION_MAX }) {
  const objetivo = max - 10;
  const peticion =
    lang === "en"
      ? `Rewrite this meta description so it is at most ${objetivo} characters long (spaces included), one or two complete sentences, keeping the search query "${busqueda}" and the tone. Return only the text, without quotes.\n\n${texto}`
      : `Reescribe esta meta description para que tenga como máximo ${objetivo} caracteres (con espacios), en una o dos frases completas, conservando la búsqueda "${busqueda}" y el tono. Devuelve solo el texto, sin comillas.\n\n${texto}`;
  try {
    // Con límite propio: si no llega a tiempo, se queda el recorte.
    const res = await client.messages.create(
      {
        model: MODEL,
        max_tokens: 300,
        messages: [{ role: "user", content: peticion }],
      },
      opcionesDeTiempo(MAX_REESCRITURA_MS),
    );
    const nueva = res.content
      ?.find((b) => b.type === "text")
      ?.text.trim()
      .replace(/^["«“]+|["»”]+$/g, "")
      .trim();
    const largo = nueva ? [...nueva].length : 0;
    return largo >= 70 && largo <= max ? nueva : null;
  } catch (err) {
    console.error(`reescribirDescripcion (${lang}) falló: ${err.message}`);
    return null;
  }
}

/**
 * Aplica las reglas de posicionamiento al borrador ya validado: cluster,
 * enlace a su página (uno por idioma), casos (máximo uno), longitudes de
 * metaTitle/metaDescription y búsquedas reservadas. Corrige lo que se puede
 * corregir sin reescribir el post y deja el resto en `seo.warnings`, que
 * sale en el resultado de la generación para la revisión manual.
 */
function applySeoRules(data, category, { cluster: clusterDelDia, targetQuery, pilares = {} } = {}) {
  const warnings = [];
  // Las descripciones que se pasaron de largo, enteras, para que
  // generateViaCreateBlogPostTool intente reescribirlas en vez de recortarlas.
  const descripcionesLargas = {};
  let cluster = data.cluster;
  if (clusterDelDia && cluster !== clusterDelDia) {
    warnings.push(`cluster "${cluster}" distinto del cluster del día; se usa ${clusterDelDia}`);
    cluster = clusterDelDia;
  } else if (!CLUSTERS_POSICIONAMIENTO.includes(cluster)) {
    warnings.push(`cluster "${cluster}" no válido; se usa el de la categoría`);
    cluster = clusterForCategory(category);
  }

  for (const lang of ["es", "en"]) {
    const key = `content_${lang}`;
    const href = clusterHref(cluster, lang);
    const count = (data[key].match(new RegExp(`href="${escapeRe(href)}"`, "g")) || []).length;
    if (count === 0) {
      warnings.push(`${lang}: sin enlace a ${href}; se añade la frase de respaldo`);
      const sentence = FALLBACK_LINK_SENTENCE[cluster][lang].replace(
        /\[\[(.+?)\]\]/,
        `<a href="${href}">$1</a>`,
      );
      data[key] = appendToLastParagraph(data[key], sentence);
    } else if (count > 1) {
      warnings.push(`${lang}: ${count} enlaces a ${href}; se deja el primero`);
      data[key] = keepFirstLinkTo(data[key], href);
    }

    // Post principal del cluster: uno, salvo que no se pueda enlazar (no
    // publicado o es el propio post); entonces ninguno.
    const pilar = pillarHref(cluster, lang);
    if (pilar) {
      const enlazable = pilares[lang] ?? true;
      const n = (data[key].match(new RegExp(`href="${escapeRe(pilar)}"`, "g")) || []).length;
      if (!enlazable) {
        if (n > 0) {
          warnings.push(`${lang}: el post principal ${pilar} no se puede enlazar (no publicado o es este post); se quita`);
          data[key] = unlinkAll(data[key], pilar);
        }
      } else if (n === 0) {
        warnings.push(`${lang}: sin enlace al post principal ${pilar}; se añade la frase de respaldo`);
        const sentence = FALLBACK_PILLAR_SENTENCE[cluster][lang].replace(
          /\[\[(.+?)\]\]/,
          `<a href="${pilar}">$1</a>`,
        );
        data[key] = appendToBodyParagraph(data[key], sentence);
      } else if (n > 1) {
        warnings.push(`${lang}: ${n} enlaces a ${pilar}; se deja el primero`);
        data[key] = keepFirstLinkTo(data[key], pilar);
      }
    }

    // Cómo trabajamos: exactamente uno.
    const about = aboutHref(lang);
    const nAbout = (data[key].match(new RegExp(`href="${escapeRe(about)}"`, "g")) || []).length;
    if (nAbout === 0) {
      warnings.push(`${lang}: sin enlace a ${about}; se añade la frase de respaldo`);
      const ancla = aboutAnchorFor(data[`slug_${lang}`] || data[`title_${lang}`], lang);
      const sentence = FALLBACK_ABOUT_SENTENCE[lang]
        .replace("{anchor}", ancla)
        .replace(/\[\[(.+?)\]\]/, `<a href="${about}">$1</a>`);
      data[key] = appendToLastParagraph(data[key], sentence);
    } else if (nAbout > 1) {
      warnings.push(`${lang}: ${nAbout} enlaces a ${about}; se deja el primero`);
      data[key] = keepFirstLinkTo(data[key], about);
    }

    // Página de venta de los posts de compra: exactamente uno, solo en español.
    const venta = lang === "es" ? paginaDeVenta(targetQuery) : null;
    if (venta) {
      const nVenta = data[key].split(`href="${venta.href}"`).length - 1;
      if (nVenta === 0) {
        warnings.push(`es: sin enlace a ${venta.href}; se añade la frase de respaldo`);
        const sentence = FALLBACK_VENTA_SENTENCE[venta.clave].replace(/\[\[(.+?)\]\]/, `<a href="${venta.href}">$1</a>`);
        data[key] = appendToBodyParagraph(data[key], sentence);
      } else if (nVenta > 1) {
        warnings.push(`es: ${nVenta} enlaces a ${venta.href}; se deja el primero`);
        data[key] = keepFirstLinkTo(data[key], venta.href);
      }
    }

    const cases = caseHrefs(lang).filter((h) => data[key].includes(`href="${h}"`));
    for (const extra of cases.slice(1)) {
      warnings.push(`${lang}: más de un caso enlazado; se quita ${extra}`);
      data[key] = data[key].replace(
        new RegExp(`<a\\s+href="${escapeRe(extra)}"[^>]*>([^<]*)<\\/a>`, "g"),
        "$1",
      );
    }
    if (cases[0]) data[key] = keepFirstLinkTo(data[key], cases[0]);

    const metaTitle = data[`meta_title_${lang}`].trim();
    if ([...metaTitle].length > META_TITLE_MAX) {
      warnings.push(`${lang}: meta_title de ${[...metaTitle].length} caracteres; se descarta y se usará el título`);
      data[`meta_title_${lang}`] = null;
    } else {
      data[`meta_title_${lang}`] = metaTitle;
    }
    const desc = data[`meta_description_${lang}`];
    if ([...desc.trim()].length > META_DESCRIPTION_MAX) {
      warnings.push(`${lang}: meta_description de ${[...desc.trim()].length} caracteres; se recorta`);
      descripcionesLargas[lang] = desc.trim();
      data[`meta_description_${lang}`] = recortarDescripcion(desc, META_DESCRIPTION_MAX);
    }

    for (const field of [`title_${lang}`, `meta_title_${lang}`, `target_query_${lang}`]) {
      for (const q of reservedQueriesIn(data[field], lang, reservadasPermitidas(targetQuery)[lang])) {
        warnings.push(`${lang}: ${field} contiene la búsqueda reservada "${q}"`);
      }
    }

    // Términos principales mencionados sin enlace a su página dueña. Solo
    // avisa: lo que bloquea (slug, título, metaTitle, repeticiones) lo mira
    // problemasHeadTerms después.
    for (const term of headTermsDe(lang)) {
      if (contarMenciones(data[key], lang).has(term.es) && !data[key].includes(`href="${term.owner[lang]}"`)) {
        warnings.push(`${lang}: el cuerpo menciona "${term[lang]}" sin enlazar a ${term.owner[lang]}`);
      }
    }
  }

  if (targetQuery) {
    if (data.target_query_es !== targetQuery) {
      warnings.push(`target_query_es era "${data.target_query_es}"; se fija la búsqueda objetivo del día`);
      data.target_query_es = targetQuery;
    }
    // El primer párrafo va con su HTML: las etiquetas solo añaden palabras, y
    // aquí se comprueba que estén las de la búsqueda.
    const primerParrafo = data.content_es.match(/<p>([\s\S]*?)<\/p>/)?.[1] ?? "";
    for (const [campo, texto] of [
      ["title_es", data.title_es],
      ["meta_description_es", data.meta_description_es],
      ["primer párrafo", primerParrafo],
    ]) {
      if (!respondeABusqueda(targetQuery, texto)) {
        warnings.push(`es: ${campo} no recoge la búsqueda objetivo "${targetQuery}"`);
      }
    }
  }

  data.cluster = cluster;
  data.seo = {
    cluster,
    targetQuery: { es: data.target_query_es, en: data.target_query_en },
    warnings,
    descripcionesLargas,
  };
  if (warnings.length) console.warn("Reglas SEO del borrador:", warnings);
  return data;
}

function countInternalLinks(html, lang) {
  if (!html) return 0;
  const prefix = `/${lang}/blog/`;
  const matches = html.match(new RegExp(`<a\\s+href="${prefix}[^"]+`, "g"));
  return matches ? matches.length : 0;
}

// Exportada solo para poder probarla.
export function validateGenerated(
  data,
  { recentPosts = [], category, cluster: clusterDelDia, targetQuery, corpus, slugsPropios = {} } = {},
) {
  const required = [
    "title_es",
    "title_en",
    "slug_es",
    "slug_en",
    "tags_es",
    "tags_en",
    "content_es",
    "content_en",
    "image_query",
    "meta_description_es",
    "meta_description_en",
    "cluster",
    "target_query_es",
    "target_query_en",
    "meta_title_es",
    "meta_title_en",
  ];
  for (const key of required) {
    if (data[key] === undefined || data[key] === null || data[key] === "") {
      throw new Error(`Campo vacío o faltante en respuesta: ${key}`);
    }
  }
  if (!Array.isArray(data.tags_es) || !Array.isArray(data.tags_en)) {
    throw new Error("tags_es y tags_en deben ser arrays");
  }
  if (!data.content_es.includes("<p>") || !data.content_es.includes("<h2>")) {
    throw new Error("content_es no parece HTML válido (faltan <p> o <h2>)");
  }
  if (!data.content_en.includes("<p>") || !data.content_en.includes("<h2>")) {
    throw new Error("content_en no parece HTML válido (faltan <p> o <h2>)");
  }

  const validSlugsEs = new Set(
    recentPosts.map((p) => p.slug_es).filter(Boolean),
  );
  const validSlugsEn = new Set(
    recentPosts.map((p) => p.slug_en).filter(Boolean),
  );
  // Páginas a las que el post puede enlazar además de a otros posts: la de
  // su cluster y los casos. Un cluster inválido lo corrige applySeoRules.
  const cluster =
    clusterDelDia ?? (CLUSTERS_POSICIONAMIENTO.includes(data.cluster) ? data.cluster : clusterForCategory(category));
  // Además, Cómo trabajamos y el post principal del cluster. El principal
  // pasa siempre el saneado: si no se puede enlazar (no publicado o es el
  // propio post), lo quita applySeoRules dejando aviso.
  const pilares = {};
  for (const lang of ["es", "en"]) {
    pilares[lang] = pilarEnlazable(cluster, lang, {
      corpus,
      slugPropio: slugsPropios[lang] ?? data[`slug_${lang}`],
    });
  }
  // Y las páginas dueñas de los términos principales, a las que enlaza su
  // primera mención. Si la dueña es un post (el de fases), solo si se puede
  // enlazar, como los principales.
  const duenas = (lang) =>
    headTermsDe(lang).map((t) => t.owner[lang]).filter((href) => {
      if (!href.startsWith(`/${lang}/blog/`)) return true;
      const c = CLUSTERS_POSICIONAMIENTO.find((k) => pillarHref(k, lang) === href);
      return c ? pilarEnlazable(c, lang, { corpus, slugPropio: slugsPropios[lang] ?? data[`slug_${lang}`] }) : false;
    });
  const allowed = (lang) =>
    new Set([
      clusterHref(cluster, lang),
      aboutHref(lang),
      ...(pillarHref(cluster, lang) ? [pillarHref(cluster, lang)] : []),
      ...caseHrefs(lang),
      ...duenas(lang),
    ]);
  data.content_es = sanitizeInvalidLinks(data.content_es, validSlugsEs, "es", allowed("es"));
  data.content_en = sanitizeInvalidLinks(data.content_en, validSlugsEn, "en", allowed("en"));
  data.internalLinks = {
    es: countInternalLinks(data.content_es, "es"),
    en: countInternalLinks(data.content_en, "en"),
  };

  const resultado = applySeoRules(data, category, { cluster: clusterDelDia, targetQuery, pilares });
  // Mismos target y rel que pone el editor del admin (enlacesContenido.js).
  resultado.content_es = normalizarEnlaces(resultado.content_es);
  resultado.content_en = normalizarEnlaces(resultado.content_en);
  return resultado;
}

function buildUserPromptFromIdea({ category, chosenIdea, trending, recentPosts }) {
  const trendingText =
    trending.length > 0
      ? trending.slice(0, 10).map(formatTrendingItem).join("\n\n")
      : "(Sin tendencias disponibles. Apóyate solo en la idea elegida.)";

  const recentText =
    recentPosts.length > 0
      ? recentPosts
          .map((p) => {
            const slugs = [];
            if (p.slug_es) slugs.push(`slug_es: ${p.slug_es}`);
            if (p.slug_en) slugs.push(`slug_en: ${p.slug_en}`);
            return `- [${p.category}] "${p.title}" (${p.date}) — ${slugs.join(" | ")}`;
          })
          .join("\n")
      : "(No hay posts recientes en la BD.)";

  return `Hoy toca generar un post para la categoría: **${category}**

## IDEA ELEGIDA POR EL USUARIO (este es el ángulo a desarrollar)

**Título orientativo:** "${chosenIdea.title}"

**Ángulo central:** ${chosenIdea.hook}

Tu trabajo es desarrollar exactamente este ángulo en un post completo siguiendo la guía editorial Room 714. El título final puede ser igual o una variante mejorada del orientativo. NO cambies el ángulo.

## Tendencias actuales en varios medios (categoría ${category}) — contexto adicional

${trendingText}

## Posts recientes de Room 714 (NO repetir tema Y enlazar 2-3 como internal links)

${recentText}

## INTERNAL LINKING (SEO)

Dentro de content_es y content_en, **enlaza inline 2-3 posts** de la lista de arriba que tengan conexión natural con el tema. Formato exacto:
- En content_es: \`<a href="/es/blog/SLUG_ES">texto natural</a>\`
- En content_en: \`<a href="/en/blog/SLUG_EN">link text</a>\`

USA SOLO los slugs literales de la lista (slug_es / slug_en). NO inventes. 1-2 enlaces; si ninguno encaja con naturalidad, NO fuerces.

${buildSeoBlock(category)}

## Tu tarea

1. Desarrolla el ángulo elegido en un post completo siguiendo la guía editorial.
2. Genera ambas versiones (ES y EN) coherentes pero NO traducción literal: cada una en su idioma nativo.
3. Asegúrate de que no se solapa con los posts recientes listados.
4. Embedde 2-3 internal links a posts recientes relacionados (sección INTERNAL LINKING).
5. Cumple la sección POSICIONAMIENTO Y SEO: cluster, búsqueda objetivo, meta title, meta description y el enlace a la página del cluster.

Llama al tool create_blog_post con los campos correspondientes.`;
}

// Presupuesto de tokens de salida para el artículo (ES + EN, 1500-2500 palabras
// cada uno). Las tomas de LinkedIn ya no van en esta llamada: se generan aparte
// en generateLinkedInTakes.
const MAX_OUTPUT_TOKENS = 32000;

// 2 intentos = 1 reintento. Cada intento es una generación completa (streaming,
// ~1-2 min), así que dos caben holgados en el maxDuration=300 de las rutas
// cron/admin. Cubre truncados puntuales y no-conformidades del modelo (el
// schema del tool no se valida solo en tool use, así que validateGenerated es
// la única garantía de que el post llega completo).
const MAX_GENERATION_ATTEMPTS = 2;

// Llama al tool create_blog_post con streaming (obligatorio por encima de ~16k
// tokens para no chocar con el timeout HTTP del SDK), detecta el truncado por
// max_tokens de forma explícita y reintenta si la generación no valida.
/**
 * Una description que se pasó de 155 sale de applySeoRules ya recortada; aquí
 * se intenta que la IA la reescriba entera. Si no lo consigue, se queda el
 * recorte. Nunca tira la generación.
 */
export async function reescribirDescripcionesLargas(data, client) {
  for (const [lang, texto] of Object.entries(data.seo?.descripcionesLargas ?? {})) {
    const nueva = await reescribirDescripcion({ client, texto, busqueda: data[`target_query_${lang}`], lang });
    if (nueva) {
      data[`meta_description_${lang}`] = nueva;
      data.seo.warnings.push(`${lang}: meta_description reescrita por la IA (${[...nueva].length} caracteres)`);
    } else {
      data.seo.warnings.push(`${lang}: no se pudo reescribir la meta_description; se queda recortada`);
    }
  }
  return data;
}

/**
 * Lanza si el metaTitle o la metaDescription del borrador ya los usa otro
 * post. Va después de reescribirDescripcionesLargas, que puede cambiar la
 * description. `corpus` es el de duplicados.js; sin él no se comprueba.
 */
export function comprobarMetasUnicas(data, corpus) {
  if (!corpus) return;
  const repetidas = metasRepetidas(data, corpus);
  if (repetidas.length) {
    const detalle = repetidas.map((r) => `${r.campo} "${r.valor}" (ya lo usa el post ${r.postId})`).join("; ");
    const err = new Error(`Metadatos repetidos: ${detalle}`);
    err.metasRepetidas = repetidas;
    throw err;
  }
}

// `reloj` (tiempos.js) acota cada intento al presupuesto de la generación.
// Sin él (regenerar desde una idea) cada intento lleva el máximo por llamada.
async function generateViaCreateBlogPostTool({
  userPrompt,
  recentPosts,
  category,
  cluster,
  targetQuery,
  corpus,
  slugsPropios,
  reloj = crearReloj(),
}) {
  const client = getAnthropicClient();
  let lastError;
  let intentos = 0;
  // Si un intento falla por metadatos repetidos, el siguiente lo sabe: sin
  // esto, el reintento recibe el mismo prompt y puede repetir lo mismo.
  let aviso = "";
  // El último borrador válido salvo por los términos principales. Si no se
  // consigue uno limpio, se devuelve este marcado como borrador: mejor un
  // borrador que revisar que un día sin post.
  let conTerminos = null;

  for (let attempt = 1; attempt <= MAX_GENERATION_ATTEMPTS; attempt += 1) {
    // Lo que queda, descontando lo que hace falta después de generar.
    const tope = reloj.tope(MAX_GENERACION_MS, RESERVA_TRAS_GENERAR_MS);
    if (attempt > 1 && tope < MIN_INTENTO_GENERACION_MS) {
      console.error(`generatePost: sin tiempo para el intento ${attempt} (quedan ${segundos(tope)})`);
      break;
    }
    if (attempt === 1 && tope < 30_000) {
      throw new Error(
        `No queda tiempo para generar el post (quedan ${segundos(tope)} del presupuesto). No se ha guardado ningún post.`,
      );
    }
    intentos = attempt;

    let response;
    try {
      const stream = client.messages.stream(
        {
          model: MODEL,
          max_tokens: MAX_OUTPUT_TOKENS,
          system: buildCachedSystemBlocks(),
          tools: [POST_TOOL],
          tool_choice: { type: "tool", name: "create_blog_post" },
          messages: [{ role: "user", content: userPrompt + aviso }],
        },
        opcionesDeTiempo(tope),
      );
      response = await stream.finalMessage();
    } catch (err) {
      lastError = esTimeout(err)
        ? Object.assign(new Error(`el modelo no respondió en ${segundos(tope)}`), { timeout: true })
        : err;
      console.error(
        `generatePost intento ${attempt}/${MAX_GENERATION_ATTEMPTS} — error de API: ${lastError.message}`,
      );
      continue;
    }

    // El truncado por presupuesto de tokens deja el JSON del tool a medias
    // (típicamente cortando content_es/content_en a mitad de frase). Detectarlo
    // aquí evita el fallo confuso de "content_es no parece HTML válido".
    if (response.stop_reason === "max_tokens") {
      lastError = new Error(
        `Respuesta truncada por max_tokens (output_tokens=${response.usage?.output_tokens}). ` +
          `El post no cupo en ${MAX_OUTPUT_TOKENS} tokens.`,
      );
      console.error(
        `generatePost intento ${attempt}/${MAX_GENERATION_ATTEMPTS}: ${lastError.message}`,
      );
      continue;
    }

    const toolUse = response.content.find((b) => b.type === "tool_use");
    if (!toolUse) {
      lastError = new Error("Claude no llamó al tool create_blog_post");
      console.error(
        `generatePost intento ${attempt}/${MAX_GENERATION_ATTEMPTS}: ${lastError.message}`,
      );
      continue;
    }

    try {
      const validated = validateGenerated(toolUse.input, { recentPosts, category, cluster, targetQuery, corpus, slugsPropios });
      await reescribirDescripcionesLargas(validated, client);
      comprobarMetasUnicas(validated, corpus);
      const resultado = {
        ...validated,
        usage: {
          input_tokens: response.usage.input_tokens,
          output_tokens: response.usage.output_tokens,
          cache_creation_input_tokens: response.usage.cache_creation_input_tokens,
          cache_read_input_tokens: response.usage.cache_read_input_tokens,
        },
      };
      // Términos principales en slug, título, metaTitle o repetidos en el
      // cuerpo (app/lib/seo/headTerms.js): se regenera con el aviso.
      const problemas = problemasHeadTerms(resultado, { slugsPropios, permitidos: terminosPermitidos(targetQuery) });
      if (!problemas.length) return resultado;
      conTerminos = { resultado, problemas };
      lastError = new Error(`términos principales: ${describirProblemas(problemas).join("; ")}`);
      aviso = avisoTerminos(problemas);
      console.error(`generatePost intento ${attempt}/${MAX_GENERATION_ATTEMPTS} — ${lastError.message}`);
    } catch (err) {
      lastError = err;
      if (err.metasRepetidas) {
        aviso = `\n\n## AVISO DEL INTENTO ANTERIOR\n\nEstos metadatos ya los usa otro post y no se pueden repetir; escribe otros distintos:\n${err.metasRepetidas.map((r) => `- ${r.campo}: "${r.valor}"`).join("\n")}`;
      }
      console.error(
        `generatePost intento ${attempt}/${MAX_GENERATION_ATTEMPTS} — validación falló: ${err.message}`,
      );
    }
  }

  if (conTerminos) return marcarBorradorPorTerminos(conTerminos.resultado, conTerminos.problemas);

  throw new Error(
    `No se pudo generar un borrador válido tras ${intentos} ${intentos === 1 ? "intento" : "intentos"}: ${lastError?.message}. No se ha guardado ningún post.`,
  );
}

/** El aviso que recibe el reintento cuando el intento anterior usó términos principales. */
function avisoTerminos(problemas) {
  return `\n\n## AVISO DEL INTENTO ANTERIOR\n\nEl post incumplía la regla de TÉRMINOS PRINCIPALES:\n${describirProblemas(problemas)
    .map((l) => `- ${l}`)
    .join("\n")}\n\nEscríbelo de nuevo con una variante long tail concreta en slug, título, meta_title y target_query, y cada término como mucho ${MAX_MENCIONES_PROMPT} veces en el cuerpo.`;
}

/**
 * Deja el borrador listo para guardarse SIN publicar: el orquestador lo guarda
 * con published=false, el correo lo avisa y el panel lo marca. Exportada solo
 * para poder probarla.
 */
export function marcarBorradorPorTerminos(data, problemas) {
  data.seo = data.seo ?? { warnings: [] };
  data.seo.headTerms = problemas;
  data.seo.borrador = true;
  for (const l of describirProblemas(problemas)) data.seo.warnings.push(`términos principales: ${l}`);
  data.seo.warnings.push("se guarda como borrador: no se publica hasta que alguien lo revise");
  return data;
}

// `cluster` y `targetQuery` son opcionales: sin ellos, el generador elige
// tema y cluster como antes (tendencias y categoría). `tema` y `angulo` los
// fija el planificador; `corpus` (duplicados.js) activa la comprobación de
// metadatos únicos.
export async function generatePostDraft({
  category,
  trending,
  recentPosts,
  publishedCorpus,
  cluster,
  targetQuery,
  tema,
  angulo,
  corpus,
  reloj,
}) {
  const userPrompt = buildUserPrompt({
    category,
    trending,
    recentPosts,
    publishedCorpus,
    cluster,
    targetQuery,
    tema,
    angulo,
  });
  return generateViaCreateBlogPostTool({ userPrompt, recentPosts, category, cluster, targetQuery, corpus, reloj });
}

export async function generatePostFromIdea({
  category,
  chosenIdea,
  trending,
  recentPosts,
  // Slugs actuales del post que se regenera: no se enlaza a sí mismo si es
  // el post principal de su cluster.
  slugsPropios,
}) {
  const userPrompt = buildUserPromptFromIdea({
    category,
    chosenIdea,
    trending,
    recentPosts,
  });
  return generateViaCreateBlogPostTool({ userPrompt, recentPosts, category, slugsPropios });
}

/* ─── Tomas de LinkedIn ──────────────────────────────────────────────────────
 * Se generan APARTE del artículo y DESPUÉS de él, a las 08:30, leyendo el
 * texto tal y como haya quedado tras la revisión manual. Antes salían en la
 * misma llamada que el artículo, del borrador sin revisar.
 * ────────────────────────────────────────────────────────────────────────── */

const TAKES_TOOL = {
  name: "create_linkedin_takes",
  description:
    "Escribe las tomas de LinkedIn de un artículo ya publicado de Room 714.",
  input_schema: {
    type: "object",
    properties: {
      takes: {
        type: "array",
        description:
          "Tomas de post nativo de LinkedIn en español sobre el mismo artículo, cada una desde un ángulo distinto. NO son traducciones ni resúmenes: son tomas distintas sobre el mismo tema.",
        items: {
          type: "object",
          properties: {
            angle: {
              type: "string",
              enum: ["data", "polemica", "conclusion"],
              description:
                "Ángulo del que tira la toma. 'data': empieza con un número o hecho concreto. 'polemica': afirmación contraintuitiva o crítica con el sector. 'conclusion': lección práctica que se llevan a la oficina.",
            },
            text: {
              type: "string",
              description:
                "Post nativo de LinkedIn en español (1000-1800 chars). Empieza con un HOOK punzante en la primera línea (lo que se ve antes del 'ver más'). Tono coloquial-profesional. 3-5 párrafos cortos separados por doble salto de línea. SIN enlaces. SIN hashtags al final (van en otro campo). Termina con una pregunta o invitación a comentar. El hook debe ser ÚNICO en cada toma. SIN comillas dobles rectas dentro del texto: para citar, comillas simples o «latinas».",
            },
            hashtags: {
              type: "array",
              items: { type: "string" },
              description:
                "3-5 hashtags (formato #SinEspacios). Mezcla específicos (#JTBD, #ProductoDigital) con generales (#IA, #UX). Sin acentos.",
            },
            image_query: {
              type: "string",
              description:
                "Frase corta en inglés (3-6 palabras) para buscar UNA imagen en Unsplash que ilustre ESTA toma. Las image_query de un mismo artículo deben ser distintas entre sí para que las publicaciones no parezcan copia. Fotografía abstracta o profesional, NO ilustración obvia del tema.",
            },
            cross_note: {
              type: "string",
              description:
                "Texto sugerido para la ACCIÓN CRUZADA de esta toma (te la indico en el prompt). Máximo 2 frases. Si no tiene acción cruzada, cadena vacía.",
            },
          },
          required: ["angle", "text", "hashtags", "image_query", "cross_note"],
          additionalProperties: false,
        },
      },
    },
    required: ["takes"],
    additionalProperties: false,
  },
  // Sin strict, la API no valida el input del tool contra input_schema: el
  // 23/09/2026 el modelo devolvió takes como cadena JSON en los dos intentos y
  // el artículo se quedó sin tomas. Con strict la API garantiza el esquema.
  // Exige additionalProperties: false en cada objeto; y cross_note pasa a
  // required para que llegue siempre (vacía si no hay acción cruzada, como ya
  // pedía el prompt).
  strict: true,
};

// Exportada para poder probarla; el flujo normal entra por generateLinkedInTakes.
export function buildTakesPrompt({
  articleTitle,
  articleContentEs,
  articleUrl,
  count,
  crossActions = [],
}) {
  const crossBlock = crossActions.slice(0, count).some(Boolean)
    ? `

## ACCIONES CRUZADAS (campo cross_note de cada toma)

Cada toma se publica en una sola cuenta y lleva una acción en la otra. Rellena cross_note según lo que le toque a cada una:

${crossActions
  .slice(0, count)
  .map((action, i) =>
    action
      ? `- Toma ${i + 1}: ${CROSS_ACTION_BRIEF[action]}`
      : `- Toma ${i + 1}: sin acción cruzada. Deja cross_note como cadena vacía.`,
  )
  .join("\n")}`
    : "";

  return `Este artículo acaba de publicarse en el blog de Room 714. Escribe **exactamente ${count} tomas** de LinkedIn que apunten a él desde ángulos distintos.

## Artículo

**Título:** ${articleTitle}

**URL:** ${articleUrl}

**Contenido:**

${articleContentEs}

## Tu tarea

1. Lee el artículo y quédate con sus ${count} ideas más fuertes: una por toma.
2. Escribe cada toma como post nativo de LinkedIn con la voz de Room 714 — la misma del artículo: crítica, pragmática, con analogías concretas y sin tono de nota de prensa.
3. Cada toma tiene que sostenerse sola: quien lea solo esa debe llevarse una idea completa, no un anzuelo vacío.
4. Los hooks de las ${count} tomas tienen que ser claramente distintos entre sí. Se publican en días diferentes de la misma semana y las lee la misma gente.
5. NO metas la URL en el texto: el enlace va aparte.
6. Dentro de text, cross_note e image_query NO uses comillas dobles rectas ("). Si citas algo, usa comillas simples o «latinas»: una comilla doble rompe el JSON del tool y la toma se pierde.

Llama al tool create_linkedin_takes con las ${count} tomas.${crossBlock}`;
}

// Un hashtag es una sola palabra: letras, números o guion bajo, con o sin
// almohadilla (el cron de publicación la añade si falta).
const HASHTAG_RE = /^#?[\p{L}\p{N}_]+$/u;

// Exportada para poder probarla.
export function validateTakes(data, count) {
  // El 23/09/2026 el modelo devolvió el array serializado dentro de un string
  // (JSON dentro de JSON). Si la cadena contiene el array, se acepta: tirar
  // una generación entera por eso deja la semana sin publicaciones. Si no es
  // JSON, cae en la comprobación de abajo con su mensaje de siempre.
  if (typeof data?.takes === "string") {
    try {
      data = { ...data, takes: JSON.parse(data.takes) };
    } catch {
      // no era JSON
    }
  }

  if (!Array.isArray(data?.takes)) {
    throw new Error(
      `takes debe ser un array con exactamente ${count} tomas (llegó ${typeof data?.takes})`,
    );
  }

  // De menos no hay nada que hacer: una toma no se inventa, hay que reintentar.
  if (data.takes.length < count) {
    throw new Error(
      `takes debe ser un array con exactamente ${count} tomas (llegaron ${data.takes.length})`,
    );
  }

  // De más sí: las primeras `count` son las que llevan briefing de acción
  // cruzada (el prompt las numera "Toma 1", "Toma 2"…), así que quedarse con
  // ellas conserva el alineamiento. Recortar cuesta una línea; reintentar
  // cuesta una generación entera y arriesga quedarse sin publicaciones.
  if (data.takes.length > count) {
    console.warn(
      `validateTakes: llegaron ${data.takes.length} tomas y se pidieron ${count}; se recortan las sobrantes`,
    );
    data.takes = data.takes.slice(0, count);
  }

  for (const [i, t] of data.takes.entries()) {
    if (!t.text || !t.angle || !t.image_query || !Array.isArray(t.hashtags)) {
      throw new Error(`takes[${i}] incompleto`);
    }

    // El 23/09/2026 llegó aquí el resto del post troceado dentro de hashtags:
    // el modelo escribió comillas dobles sin escapar dentro de text y la API
    // reparó el JSON como pudo (text cortado en la comilla, y la frase citada,
    // el resto del post y los tokens "hashtags" y " [" como hashtags). Cumple
    // el esquema, así que strict no lo para. Esto sí, y el bucle reintenta.
    if (!t.hashtags.every((h) => typeof h === "string" && HASHTAG_RE.test(h))) {
      throw new Error(
        `takes[${i}] hashtags mal formados: ${JSON.stringify(t.hashtags).slice(0, 200)}`,
      );
    }
  }
  return data;
}

// Presupuesto holgado: tres posts de 1800 caracteres son ~1.500 tokens. 8k deja
// margen de sobra sin acercarse al timeout HTTP del SDK en modo no-streaming.
const MAX_TAKES_OUTPUT_TOKENS = 8000;

// Bloque de sistema propio. NO se reutiliza buildCachedSystemBlocks(): aquel
// lleva la guía del artículo, que pide 1500-2500 palabras, HTML de TipTap y
// enlaces internos obligatorios — nada de eso aplica a una toma de LinkedIn.
//
// Sin cache_control a propósito: son unos 900 tokens, por debajo del mínimo
// cacheable, y la llamada corre dos veces por semana con más de una hora entre
// una y otra, así que no habría lectura que amortizara la escritura.
function buildTakesSystemBlocks() {
  return [{ type: "text", text: LINKEDIN_GUIDE }];
}

export async function generateLinkedInTakes({
  articleTitle,
  articleContentEs,
  articleUrl,
  count,
  crossActions,
}) {
  const client = getAnthropicClient();
  const userPrompt = buildTakesPrompt({
    articleTitle,
    articleContentEs,
    articleUrl,
    count,
    crossActions,
  });

  let lastError;

  for (let attempt = 1; attempt <= MAX_GENERATION_ATTEMPTS; attempt += 1) {
    let response;
    try {
      response = await client.messages.create({
        model: MODEL,
        max_tokens: MAX_TAKES_OUTPUT_TOKENS,
        system: buildTakesSystemBlocks(),
        tools: [TAKES_TOOL],
        tool_choice: { type: "tool", name: "create_linkedin_takes" },
        messages: [{ role: "user", content: userPrompt }],
      });
    } catch (err) {
      lastError = err;
      console.error(
        `generateLinkedInTakes intento ${attempt}/${MAX_GENERATION_ATTEMPTS} — error de API: ${err.message}`,
      );
      continue;
    }

    if (response.stop_reason === "max_tokens") {
      lastError = new Error(
        `Respuesta truncada por max_tokens (output_tokens=${response.usage?.output_tokens})`,
      );
      console.error(
        `generateLinkedInTakes intento ${attempt}/${MAX_GENERATION_ATTEMPTS}: ${lastError.message}`,
      );
      continue;
    }

    const toolUse = response.content.find((b) => b.type === "tool_use");
    if (!toolUse) {
      lastError = new Error("Claude no llamó al tool create_linkedin_takes");
      console.error(
        `generateLinkedInTakes intento ${attempt}/${MAX_GENERATION_ATTEMPTS}: ${lastError.message}`,
      );
      continue;
    }

    try {
      const validated = validateTakes(toolUse.input, count);
      return {
        takes: validated.takes,
        usage: {
          input_tokens: response.usage.input_tokens,
          output_tokens: response.usage.output_tokens,
          cache_creation_input_tokens: response.usage.cache_creation_input_tokens,
          cache_read_input_tokens: response.usage.cache_read_input_tokens,
        },
      };
    } catch (err) {
      lastError = err;
      // El principio del payload va al log: sin él, "llegó string" no dice si
      // el modelo devolvió JSON serializado, prosa o un truncado.
      console.error(
        `generateLinkedInTakes intento ${attempt}/${MAX_GENERATION_ATTEMPTS} — validación falló: ${err.message}. Input recibido: ${JSON.stringify(toolUse.input).slice(0, 400)}`,
      );
    }
  }

  throw new Error(
    `No se pudieron generar las tomas tras ${MAX_GENERATION_ATTEMPTS} intentos: ${lastError?.message}`,
  );
}
