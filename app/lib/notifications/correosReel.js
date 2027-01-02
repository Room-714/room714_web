// Correos de los reels a José: listo para revisar, fallido y sin recoger.
// Ninguno lanza: el estado ya está guardado y se ve en el panel aunque el
// correo falle.
import { Resend } from "resend";

const esc = (v) =>
  String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const CAJA = "white-space: pre-wrap; background: #f6f6f6; padding: 12px; border-radius: 6px;";

async function enviar(subject, contenido) {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.DRAFT_REVIEW_EMAIL || "joseantonio.cesfranjo@room714.com";
  if (!apiKey) {
    console.warn("RESEND_API_KEY no configurada, saltando email");
    return { success: false, skipped: true };
  }
  try {
    const { error } = await new Resend(apiKey).emails.send({
      from: "Room 714 <onboarding@resend.dev>",
      to: [to],
      subject,
      html: `<div style="font-family: sans-serif; color: #333; max-width: 640px;">${contenido}</div>`,
    });
    if (error) {
      console.error("Resend error (reels):", error);
      return { success: false, error };
    }
    return { success: true };
  } catch (err) {
    console.error("Error enviando el correo de reels:", err);
    return { success: false, error: err.message };
  }
}

function boton(reel, texto) {
  const baseUrl = process.env.NEXTAUTH_URL || "https://www.room714.com";
  return `<p style="margin: 20px 0;"><a href="${esc(baseUrl)}/admin/reels/${reel.id}" style="background:#000;color:#fff;padding:14px 22px;text-decoration:none;border-radius:8px;font-weight:bold;display:inline-block;">${texto}</a></p>`;
}

const tituloDe = (reel) => reel.tituloReel ?? reel.titulo;

export function sendReelListoEmail(reel) {
  return enviar(
    `Reel listo para revisar: ${tituloDe(reel)}`,
    `<h2>${esc(tituloDe(reel))}</h2>
  <p>El reel está listo. Míralo y apruébalo o recházalo.</p>
  ${boton(reel, "Revisar el reel")}
  <p style="${CAJA}">${esc(reel.caption)}</p>
  <p style="font-size: 13px; color: #666;">No se publica nada hasta que lo apruebes.</p>`,
  );
}

export function sendReelFallidoEmail(reel) {
  return enviar(
    `Reel fallido: ${tituloDe(reel)}`,
    `<h2>${esc(tituloDe(reel))}</h2>
  <p>El reel no ha salido adelante. Motivo:</p>
  <p style="${CAJA}">${esc(reel.motivo)}</p>
  ${boton(reel, "Ver el reel")}
  <p style="font-size: 13px; color: #666;">Cuando esté resuelto, vuelve a activarlo desde esa página.</p>`,
  );
}

/** Un solo correo con todos los encargos que el worker no ha terminado. */
export function sendReelsSinRecogerEmail(reels) {
  return enviar(
    reels.length === 1
      ? `Reel sin hacer: ${tituloDe(reels[0])}`
      : `${reels.length} reels sin hacer`,
    `<h2>El reel de hoy sigue pendiente</h2>
  <p>Son las 18:00 y el worker no lo ha entregado: el PC ha estado apagado, el worker ha dado un error o todavía está trabajando.</p>
  <ul>${reels.map((r) => `<li>${esc(tituloDe(r))}</li>`).join("")}</ul>
  <p>Para lanzarlo a mano, en PowerShell:</p>
  <p style="${CAJA}">Start-ScheduledTask -TaskName 'Room 714 - Reels'</p>
  <p style="font-size: 13px; color: #666;">Lo que ha hecho queda en C:\\Users\\josea\\reels\\registros.</p>
  ${boton(reels[0], "Ver el reel")}`,
  );
}
