// Planificación del tema de un post ANTES de generarlo.
//
// Una llamada corta al modelo (sin escribir el post) que:
// - fija el tema: la búsqueda objetivo del día, el tema que se pida a mano o,
//   si no hay ninguno, uno que propone a partir de las tendencias;
// - propone un ángulo que no repita lo ya escrito;
// - asigna uno de los tres clusters del posicionamiento, o NINGUNO si el tema
//   no encaja (y entonces no se genera);
// - hace la comprobación semántica de duplicados: recibe la lista numerada de
//   títulos existentes y dice cuál cubre ya el tema, si alguno lo cubre.
//
// La comprobación léxica (duplicados.js) va aparte y no depende del modelo.

import { getAnthropicClient, MODEL } from "./anthropic";
import { CLUSTERS, CLUSTERS_POSICIONAMIENTO, RESERVED_QUERIES } from "../seo/clusters";
import { HEAD_TERMS } from "../seo/headTerms";
import { MAX_PLANIFICADOR_MS, esTimeout, opcionesDeTiempo, segundos } from "./tiempos";

export const SIN_CLUSTER = "NINGUNO";

const PLAN_TOOL = {
  name: "planificar_post",
  description: "Fija el tema, el ángulo y el cluster de un post, y comprueba si ya existe uno que lo cubre.",
  input_schema: {
    type: "object",
    properties: {
      tema_es: {
        type: "string",
        description: "El tema del post en español, como una búsqueda o pregunta corta (4-10 palabras).",
      },
      tema_en: { type: "string", description: "El mismo tema en inglés." },
      angulo_es: {
        type: "string",
        description: "En una o dos frases, el ángulo concreto que tendrá el post y que ningún post existente tiene.",
      },
      cluster: {
        type: "string",
        enum: [...CLUSTERS_POSICIONAMIENTO, SIN_CLUSTER],
        description: `Cluster del tema. ${SIN_CLUSTER} si no encaja con claridad en ninguno.`,
      },
      // motivo va ANTES que duplicado_de: el modelo rellena los campos en
      // orden, y con duplicado_de primero se comprometía con un número y
      // luego escribía en motivo que "no es un duplicado real" (30-11-2026).
      motivo: {
        type: "string",
        description:
          "Una o dos frases: si algún post existente ya cubre este tema, cuál y por qué; si no encaja en ningún cluster, por qué. Nombra los posts por su título, nunca por su número de la lista (el panel no lo enseña). Vacío si nada de eso.",
      },
      duplicado_de: {
        type: "integer",
        description:
          "Número (de la lista de posts existentes) del post que ya cubre este tema: misma pregunta o misma tesis central, aunque cambien las palabras o el enfoque. 0 si ninguno lo cubre. Tiene que ser coherente con motivo: si motivo concluye que no es duplicado, 0.",
      },
    },
    required: ["tema_es", "tema_en", "angulo_es", "cluster", "motivo", "duplicado_de"],
  },
};

const ESTADO = { publicado: "publicado", programado: "programado", borrador: "borrador" };

/** La lista numerada que ve el modelo. El número es el que devuelve en `duplicado_de`. */
export function listaNumerada(existentes) {
  return existentes
    .map((p, i) => {
      const titulo = p.title_es || p.title_en || "(sin título)";
      const meta = p.metaTitle_es && p.metaTitle_es !== titulo ? ` · metaTitle: "${p.metaTitle_es}"` : "";
      const slug = p.slug_es ? ` · /${p.slug_es}` : "";
      return `${i + 1}. "${titulo}" (${ESTADO[p.estado] ?? p.estado}, ${p.date})${meta}${slug}`;
    })
    .join("\n");
}

function bloqueClusters() {
  return CLUSTERS_POSICIONAMIENTO.map((c) => {
    const cl = CLUSTERS[c];
    return `- **${c}** — ${cl.name.es}. Búsquedas de ejemplo: ${cl.postQueries.es.join("; ")}.`;
  }).join("\n");
}

// Exportada para probarla.
export function buildPlanPrompt({ category, clusterSugerido, clusterFijo, temaFijo, trending = [], existentes = [], evitar = [], convive = [] }) {
  const tendencias = trending.length
    ? trending
        .slice(0, 12)
        .map((t, i) => `${i + 1}. ${t.title}${t.source ? ` — ${t.source}` : ""}`)
        .join("\n")
    : "(sin tendencias)";

  const tarea = temaFijo
    ? `El tema está fijado: **"${temaFijo}"**. Ponlo tal cual en tema_es (y su equivalente en tema_en). No lo cambies por otro: tu trabajo es comprobarlo y proponer el ángulo.`
    : `Propón UN tema para un post de la categoría ${category}${clusterFijo ? ` (cluster obligatorio: ${clusterFijo}; el tema tiene que pertenecer a ese cluster)` : clusterSugerido ? ` (cluster sugerido: ${clusterSugerido})` : ""}, a partir de las tendencias de abajo, que NO esté cubierto por ningún post existente.`;

  // Artículos cercanos que no impiden escribir un tema de la cola de compra.
  const cercanos = existentes.filter((p) => convive.includes(p.slug_es)).map((p) => `"${p.title_es}"`);
  const excepcion = cercanos.length
    ? ` Excepción aprobada: ${cercanos.join(" y ")} no cuenta como duplicado de este tema; propón en angulo_es un ángulo que no repita lo que ya cuenta.`
    : "";

  const rechazados = evitar.length
    ? `\n## Temas ya descartados (no los propongas ni propongas uno equivalente)\n${evitar.map((t) => `- ${t}`).join("\n")}\n`
    : "";

  return `Vas a planificar el próximo post del blog de Room 714 antes de escribirlo.

## Tarea
${tarea}

1. Comprueba el tema contra la lista de posts existentes. Si alguno ya responde a la misma pregunta o defiende la misma tesis central —aunque el título, las palabras o el enfoque sean distintos—, pon su número en duplicado_de y explica por qué en motivo. Dos posts que compiten por la misma búsqueda en Google son duplicados aunque cada uno tenga su matiz.${excepcion}
2. Si no es duplicado, propón en angulo_es un ángulo nuevo, que no repita el de ningún post existente.
3. Asigna el cluster. Si el tema no encaja con claridad en ninguno de los tres, usa ${SIN_CLUSTER} y explica por qué en motivo.
4. Nunca propongas un tema que sea o contenga un término principal, tampoco con artículo o en plural: ${HEAD_TERMS.map((t) => `"${t.es}"`).join("; ")}. Son de páginas comerciales. Elige una variante long tail concreta de lo que tratará el post (por ejemplo "handoff entre diseño y desarrollo", no "diseño y desarrollo de producto digital").
5. ${temaFijo ? `Las búsquedas reservadas a páginas (${RESERVED_QUERIES.es.join("; ")}) no son motivo para rechazar el tema fijado: lo ha aprobado una persona.` : `Nunca uses como tema una búsqueda reservada a una página: ${RESERVED_QUERIES.es.join("; ")}.`}

${temaFijo ? "" : `6. El tema se decide en español, por lo que se busca en España; tema_en es solo su equivalente. Muchas tendencias llegan en inglés: úsalas como contexto, nunca para elegir un tema que solo se busca en inglés. Prioridad alta: lo que se pregunta quien va a contratar en España (cuánto cuesta un producto digital, cuándo cambiar de ERP, qué procesos automatizar). Prioridad baja: observabilidad de agentes de IA; no la propongas si hay otra opción.\n`}
## Clusters
${bloqueClusters()}

## Tendencias de esta semana
${tendencias}
${rechazados}
## Posts existentes (publicados, programados y borradores)
${listaNumerada(existentes) || "(ninguno)"}

Llama a la herramienta planificar_post.`;
}

/**
 * Pasa la respuesta del modelo a algo que el orquestador pueda usar.
 * Exportada para probarla sin llamar al modelo.
 */
export function interpretarPlan(input, existentes, { temaFijo } = {}) {
  const indice = Number.isInteger(input?.duplicado_de) ? input.duplicado_de : 0;
  const duplicado = indice >= 1 && indice <= existentes.length ? existentes[indice - 1] : null;
  const cluster = CLUSTERS_POSICIONAMIENTO.includes(input?.cluster) ? input.cluster : null;
  return {
    // Con tema fijado manda el tema fijado, aunque el modelo lo reformule.
    tema_es: temaFijo ?? String(input?.tema_es ?? "").trim(),
    tema_en: String(input?.tema_en ?? "").trim(),
    angulo_es: String(input?.angulo_es ?? "").trim(),
    cluster,
    sinCluster: input?.cluster === SIN_CLUSTER || !cluster,
    duplicadoDe: duplicado,
    motivo: String(input?.motivo ?? "").trim(),
  };
}

/**
 * Una sola llamada al modelo, con límite de tiempo (`timeoutMs`) y sin
 * reintentos. Lanza si el modelo no usa la herramienta o no responde a tiempo.
 */
export async function planificarTema({
  category,
  clusterSugerido,
  clusterFijo,
  temaFijo,
  trending,
  existentes,
  evitar,
  convive,
  timeoutMs = MAX_PLANIFICADOR_MS,
}) {
  const client = getAnthropicClient();
  let response;
  try {
    response = await client.messages.create(
      {
        model: MODEL,
        max_tokens: 1500,
        tools: [PLAN_TOOL],
        tool_choice: { type: "tool", name: PLAN_TOOL.name },
        messages: [
          {
            role: "user",
            content: buildPlanPrompt({ category, clusterSugerido, clusterFijo, temaFijo, trending, existentes, evitar, convive }),
          },
        ],
      },
      opcionesDeTiempo(timeoutMs),
    );
  } catch (err) {
    if (esTimeout(err)) {
      throw new Error(
        `El planificador no respondió en ${segundos(timeoutMs)}; no se ha generado nada. Vuelve a intentarlo en unos minutos.`,
      );
    }
    throw err;
  }
  const toolUse = response.content.find((b) => b.type === "tool_use");
  if (!toolUse) throw new Error("El planificador no devolvió un plan");
  return {
    ...interpretarPlan(toolUse.input, existentes, { temaFijo }),
    usage: { input_tokens: response.usage?.input_tokens, output_tokens: response.usage?.output_tokens },
  };
}
