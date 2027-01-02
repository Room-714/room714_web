import { Resend } from "resend";
import { buildLinkedInVariantsSection } from "@/app/lib/notifications/linkedinManual";

const escapar = (t) =>
  String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const AVISO = "background:#fff4e5;border-left:4px solid #f59e0b;padding:10px 12px;margin:8px 0;";

/**
 * Sección de posicionamiento del correo: cluster, búsqueda objetivo y avisos
 * (sin búsquedas libres en el cluster, sin enlace a la página del cluster).
 * Pura para poder probarla sin enviar nada. `seo` lo arma el orquestador.
 */
export function buildSeoSection(seo) {
  if (!seo) return "";
  const avisos = [];
  if (seo.borradorPorTerminos?.length) {
    avisos.push(
      `<strong>Guardado como BORRADOR: no se publicará a las 07:30.</strong> Tras regenerarlo sigue compitiendo con una página comercial por un término principal:<br>${seo.borradorPorTerminos.map(escapar).join("<br>")}<br>Corrige slug, título, metaTitle o repeticiones en el admin y publícalo a mano.`,
    );
  }
  if (seo.sinBusquedas) {
    avisos.push(
      `No quedan búsquedas sin cubrir en la lista de ${escapar(seo.clusterDelDia)}: este post se ha generado como antes, con el tema de las tendencias. Hay que ampliar la lista (app/lib/seo/busquedasObjetivo.js).`,
    );
  }
  if (seo.sinEnlaceCluster?.length) {
    avisos.push(
      `El post no enlaza a la página de su cluster en ${seo.sinEnlaceCluster.map((l) => l.toUpperCase()).join(" ni en ")}. Añade el enlace antes de las 08:30.`,
    );
  }
  const lista = seo.busquedaDeLaLista;
  const busqueda = seo.busqueda
    ? `"${escapar(seo.busqueda)}"${lista ? ` <span style="color:#666;">(n.º ${lista.posicion} de ${lista.total} de la lista)</span>` : ` <span style="color:#666;">(elegida por la IA, no de la lista)</span>`}`
    : "—";
  return `
  <p><strong>Cluster:</strong> ${seo.cluster ? `${escapar(seo.cluster)} · ${escapar(seo.clusterName ?? "")}` : "—"}</p>
  <p><strong>Búsqueda objetivo:</strong> ${busqueda}</p>
  ${avisos.map((a) => `<p style="${AVISO}">⚠ ${a}</p>`).join("\n  ")}`;
}

/** ¿Hay algo que revisar en el post? Sin avisos no se manda el correo. */
export function tieneAvisos(seo) {
  return Boolean(
    seo?.borradorPorTerminos?.length || seo?.sinBusquedas || seo?.sinEnlaceCluster?.length,
  );
}

export async function sendDraftReadyEmail({
  post,
  translationEs,
  category,
  linkedinVariants = [],
  postUrl,
  seo = null,
}) {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.DRAFT_REVIEW_EMAIL || "joseantonio.cesfranjo@room714.com";

  if (!apiKey) {
    console.warn("RESEND_API_KEY no configurada, saltando email");
    return { success: false, skipped: true };
  }

  const resend = new Resend(apiKey);
  const baseUrl = process.env.NEXTAUTH_URL || "https://www.room714.com";
  const adminUrl = `${baseUrl}/admin?postId=${post.id}`;
  const resolvedPostUrl =
    postUrl || `${baseUrl}/es/blog/${translationEs.slug}`;

  const linkedinSection = buildLinkedInVariantsSection({
    variants: linkedinVariants,
    postUrl: resolvedPostUrl,
  });

  try {
    const { error } = await resend.emails.send({
      from: "Room 714 <onboarding@resend.dev>",
      to: [to],
      subject: seo?.borradorPorTerminos?.length
        ? `Post de hoy en BORRADOR (revisar): ${translationEs.title}`
        : `Post de hoy con avisos: ${translationEs.title}`,
      html: `
<div style="font-family: sans-serif; color: #333; max-width: 640px;">
  <h2 style="border-bottom: 1px solid #eee; padding-bottom: 10px;">Post generado y programado</h2>
  <p>Se ha generado el artículo de hoy. <strong>Se publicará automáticamente a las 07:30 en la web</strong>, salvo que lo despubliques o lo borres antes. Tienes de <strong>08:00 a 08:30</strong> para revisarlo: a las 08:30 se escribe a partir de él el texto de LinkedIn. LinkedIn se publica solo: el viernes la página de empresa lleva el mejor artículo de la semana y tu perfil usa los artículos los martes y jueves.</p>
  <p><strong>Categoría:</strong> ${category}</p>
  <p><strong>Título:</strong> ${translationEs.title}</p>
  <p><strong>Tags:</strong> ${translationEs.tags.join(", ")}</p>
  ${buildSeoSection(seo)}
  <p style="margin-top: 20px;">
    <a href="${adminUrl}" style="background:#000;color:#fff;padding:12px 20px;text-decoration:none;border-radius:8px;font-weight:bold;display:inline-block;">
      Revisar / editar / rechazar
    </a>
  </p>
  <p style="margin-top: 30px; font-size: 13px; color: #666;">
    Si no haces nada: el artículo se publica a las 07:30 tal cual en la web, y LinkedIn sigue su calendario automático.<br>
    Si quieres editarlo: entra en el admin, modifica lo que necesites y guarda. Si lo editas <strong>antes de las 08:30</strong>, el texto de LinkedIn saldrá del texto nuevo.<br>
    Si quieres rechazarlo: despublícalo o bórralo desde el admin antes de las 07:30.
  </p>
  ${linkedinSection}
</div>
      `,
    });

    if (error) {
      console.error("Resend error:", error);
      return { success: false, error };
    }
    return { success: true };
  } catch (error) {
    console.error("draftReady email error:", error);
    return { success: false, error: error.message };
  }
}
