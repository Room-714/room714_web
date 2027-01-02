import { Resend } from "resend";

const esc = (v) =>
  String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

/**
 * Aviso de que un reel espera aprobación. Nunca lanza: el reel ya está
 * guardado y se ve en el panel aunque el correo falle.
 */
export async function sendReelListoEmail(reel) {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.DRAFT_REVIEW_EMAIL || "joseantonio.cesfranjo@room714.com";
  if (!apiKey) {
    console.warn("RESEND_API_KEY no configurada, saltando email");
    return { success: false, skipped: true };
  }

  const baseUrl = process.env.NEXTAUTH_URL || "https://www.room714.com";
  const titulo = reel.tituloReel ?? reel.titulo;
  try {
    const { error } = await new Resend(apiKey).emails.send({
      from: "Room 714 <onboarding@resend.dev>",
      to: [to],
      subject: `Reel listo para revisar: ${titulo}`,
      html: `
<div style="font-family: sans-serif; color: #333; max-width: 640px;">
  <h2>${esc(titulo)}</h2>
  <p>El reel está listo. Míralo y apruébalo o recházalo.</p>
  <p style="margin: 20px 0;">
    <a href="${esc(baseUrl)}/admin/reels/${reel.id}" style="background:#000;color:#fff;padding:14px 22px;text-decoration:none;border-radius:8px;font-weight:bold;display:inline-block;">
      Revisar el reel
    </a>
  </p>
  <p style="white-space: pre-wrap; background: #f6f6f6; padding: 12px; border-radius: 6px;">${esc(reel.caption)}</p>
  <p style="font-size: 13px; color: #666;">No se publica nada hasta que lo apruebes.</p>
</div>`,
    });
    if (error) {
      console.error("Resend error (reelListo):", error);
      return { success: false, error };
    }
    return { success: true };
  } catch (err) {
    console.error("reelListo email error:", err);
    return { success: false, error: err.message };
  }
}
